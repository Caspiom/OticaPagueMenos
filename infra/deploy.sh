#!/usr/bin/env bash
# Deploy do backend do catálogo (CloudFormation puro, sem SAM).
# Uso: infra/deploy.sh           (usa o perfil AWS "oticapm", região us-east-2)
# Requer: aws cli, node/npm, python3.
set -euo pipefail

PROFILE="${AWS_PROFILE:-oticapm}"
REGION="${AWS_REGION:-us-east-2}"
STACK="${STACK:-oticapm-catalogo}"
ALERT_EMAIL="${ALERT_EMAIL:?defina ALERT_EMAIL (e-mail do alerta de custo)}"
AWS="aws --profile $PROFILE --region $REGION"

HERE="$(cd "$(dirname "$0")" && pwd)"
ACCOUNT="$($AWS sts get-caller-identity --query Account --output text)"
CODE_BUCKET="oticapm-artifacts-${ACCOUNT}-${REGION}"

echo "→ conta $ACCOUNT, região $REGION, stack $STACK"

# 1) bucket de artefatos (idempotente)
if ! $AWS s3api head-bucket --bucket "$CODE_BUCKET" 2>/dev/null; then
  $AWS s3api create-bucket --bucket "$CODE_BUCKET" \
    --create-bucket-configuration "LocationConstraint=$REGION" >/dev/null
  $AWS s3api put-public-access-block --bucket "$CODE_BUCKET" \
    --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
fi

# 2) empacota a Lambda (zip determinístico → só muda a chave se o código mudar)
(cd "$HERE/lambda" && npm ci --omit=dev --no-audit --no-fund >/dev/null)
ZIP="$(mktemp -d)/api.zip"
python3 - "$HERE/lambda" "$ZIP" <<'PY'
import hashlib, os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
files = []
for root, _, names in os.walk(src):
    for n in names:
        p = os.path.join(root, n)
        files.append((os.path.relpath(p, src), p))
files.sort()
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for rel, p in files:
        zi = zipfile.ZipInfo(rel, (2020, 1, 1, 0, 0, 0))
        zi.external_attr = 0o644 << 16
        zi.compress_type = zipfile.ZIP_DEFLATED
        with open(p, "rb") as f:
            z.writestr(zi, f.read())
print(hashlib.sha256(open(out, "rb").read()).hexdigest()[:16], file=open(out + ".hash", "w"))
PY
HASH="$(cat "$ZIP.hash")"
KEY="lambda/api-$HASH.zip"
$AWS s3 cp "$ZIP" "s3://$CODE_BUCKET/$KEY" --only-show-errors

# 3) stack
$AWS cloudformation deploy \
  --stack-name "$STACK" \
  --template-file "$HERE/template.yaml" \
  --capabilities CAPABILITY_IAM \
  --no-fail-on-empty-changeset \
  --parameter-overrides \
    "CodeBucket=$CODE_BUCKET" "CodeKey=$KEY" "AlertEmail=$ALERT_EMAIL"

$AWS cloudformation describe-stacks --stack-name "$STACK" \
  --query 'Stacks[0].Outputs[].[OutputKey,OutputValue]' --output text

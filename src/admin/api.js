import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
} from 'amazon-cognito-identity-js'
import { CONFIG } from '../config'

const pool = new CognitoUserPool({
  UserPoolId: CONFIG.cognito.userPoolId,
  ClientId: CONFIG.cognito.clientId,
})

// ───────── login ─────────

// Resolve {status:'ok'} ou {status:'newPassword', complete(novaSenha)} no primeiro acesso.
export function signIn(email, password) {
  const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool })
  return new Promise((resolve, reject) => {
    user.authenticateUser(new AuthenticationDetails({ Username: user.getUsername(), Password: password }), {
      onSuccess: () => resolve({ status: 'ok' }),
      onFailure: (err) => reject(new Error(friendly(err))),
      newPasswordRequired: () =>
        resolve({
          status: 'newPassword',
          complete: (newPassword) =>
            new Promise((res, rej) =>
              user.completeNewPasswordChallenge(newPassword, {}, {
                onSuccess: () => res(),
                onFailure: (err) => rej(new Error(friendly(err))),
              }),
            ),
        }),
    })
  })
}

export function signOut() {
  pool.getCurrentUser()?.signOut()
}

// ID token válido (renova sozinho com o refresh token) ou null se não há sessão.
export function getToken() {
  const user = pool.getCurrentUser()
  if (!user) return Promise.resolve(null)
  return new Promise((resolve) => {
    user.getSession((err, session) => resolve(!err && session?.isValid() ? session.getIdToken().getJwtToken() : null))
  })
}

export function forgotPassword(email) {
  const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool })
  return new Promise((resolve, reject) =>
    user.forgotPassword({ onSuccess: () => resolve(), onFailure: (e) => reject(new Error(friendly(e))) }),
  )
}

export function confirmForgotPassword(email, code, newPassword) {
  const user = new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool })
  return new Promise((resolve, reject) =>
    user.confirmPassword(code.trim(), newPassword, {
      onSuccess: () => resolve(),
      onFailure: (e) => reject(new Error(friendly(e))),
    }),
  )
}

function friendly(err) {
  switch (err?.code) {
    case 'NotAuthorizedException':
      return 'E-mail ou senha incorretos.'
    case 'UserNotFoundException':
      return 'E-mail ou senha incorretos.'
    case 'InvalidPasswordException':
      return 'A senha precisa ter 10+ caracteres, com maiúscula, minúscula e número.'
    case 'CodeMismatchException':
      return 'Código incorreto.'
    case 'ExpiredCodeException':
      return 'Código expirado. Peça um novo.'
    case 'LimitExceededException':
    case 'TooManyRequestsException':
      return 'Muitas tentativas. Aguarde alguns minutos.'
    default:
      return 'Não foi possível concluir. Tente novamente.'
  }
}

// ───────── API do catálogo ─────────

export class SessionExpired extends Error {}

async function request(method, path, body) {
  const token = await getToken()
  if (!token) throw new SessionExpired('Sessão expirada. Entre novamente.')
  const res = await fetch(`${CONFIG.apiUrl}${path}`, {
    method,
    headers: { authorization: token, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) throw new SessionExpired('Sessão expirada. Entre novamente.')
  if (!res.ok) throw new Error(data.error || 'Erro ao falar com o servidor.')
  return data
}

export const listProducts = () => request('GET', '/products').then((d) => d.products)
export const createProduct = (p) => request('POST', '/products', p)
export const updateProduct = (id, patch) => request('PATCH', `/products/${id}`, patch)
export const deleteProduct = (id) => request('DELETE', `/products/${id}`)

export const listPromos = () => request('GET', '/promos').then((d) => d.promos)
export const createPromo = (p) => request('POST', '/promos', p)
export const updatePromo = (id, patch) => request('PATCH', `/promos/${id}`, patch)
export const deletePromo = (id) => request('DELETE', `/promos/${id}`)

// ───────── fotos ─────────

const MAX_SIDE = 1600

// Reduz e converte para WebP no navegador: foto leve, bem abaixo do limite de 3 MB.
async function shrink(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88))
  if (!blob) throw new Error('Não foi possível processar a foto.')
  return blob
}

// Envia uma foto e devolve a chave (key) que o produto guarda.
export async function uploadPhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.')
  const blob = await shrink(file)
  const { key, uploadUrl } = await request('POST', '/uploads', { contentType: blob.type, size: blob.size })
  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': blob.type, 'cache-control': 'public, max-age=31536000, immutable' },
    body: blob,
  })
  if (!put.ok) throw new Error('Falha ao enviar a foto. Tente de novo.')
  return key
}

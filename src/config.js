// Valores públicos do backend (qualquer visitante os vê no bundle; não são segredos).
// Gerados pela stack `oticapm-catalogo` (infra/template.yaml, saída do deploy).
export const CONFIG = {
  apiUrl: 'https://f5uylctr44.execute-api.us-east-2.amazonaws.com',
  mediaUrl: 'https://d154cn3ul6ltie.cloudfront.net',
  cognito: {
    userPoolId: 'us-east-2_iKlo3gxFK',
    clientId: '4akst624ub94upnpv32af3bfmp',
  },
}

// ⚠️ Substitua pelo número real de WhatsApp (somente números, com DDI)
export const WHATSAPP_NUMBER = '5571996860176'
export const WHATSAPP_MESSAGE = 'Olá! Vim pelo site e gostaria de saber mais sobre os produtos da Ótica Pague Menos. 😊'
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`

export const STORE_INFO = {
  name: 'Ótica Pague Menos',
  tagline: 'Veja o mundo da melhor forma',
  // ⚠️ Substitua pelas informações reais
  address: 'Shopping Piedade, Loja 45',
  street: 'Rua Junqueira Ayres, 165',
  neighborhood: 'Piedade, Salvador, BA',
  cep: 'CEP: 40415-000',
  phone: '(71) 9 9686-0176',
  email: 'contato@oticapaguemenos.com.br',
  instagram: 'https://www.instagram.com/oticapaguemenos.oficial/',
  hours: [
    { days: 'Segunda a Sábado', time: '9h às 20h' },
  ],
  mapsEmbed: 'https://maps.google.com/maps?q=Rua+Junqueira+Ayres+165+Piedade+Salvador+Bahia&t=m&z=17&output=embed&iwloc=near',
  mapsLink: 'https://maps.google.com/maps?q=Rua+Junqueira+Ayres+165+Piedade+Salvador+Bahia',
}

export const BRANDS = [
  "V'Gaspari", 'Eagle', 'Fênix', 'Ray-Ban',
  'Tommy Hilfiger', 'Pierre Cardin', 'Polaroid', 'Carrera',
]

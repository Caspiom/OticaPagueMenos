# Ótica Pague Menos — site

Site institucional e catálogo da Ótica Pague Menos (Shopping Piedade, Salvador/BA).

React 18 · Vite 5 · Tailwind CSS 3 · React Router 7

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:5173
```

| Comando           | O que faz                                        |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento                      |
| `npm run build`   | Gera `public/sitemap.xml` e o build em `dist/`   |
| `npm run preview` | Serve o build localmente                         |
| `npm run lint`    | ESLint                                           |
| `npm run format`  | Prettier (inclui ordenação das classes Tailwind) |

## Páginas

| Rota              | Página                                                               |
| ----------------- | -------------------------------------------------------------------- |
| `/`               | Início                                                               |
| `/catalogo`       | Catálogo com busca e filtros (`?categoria=`, `?formato=`, `?busca=`) |
| `/catalogo/:slug` | Página de cada produto (ex.: `/catalogo/pm-f001`)                    |

## Onde editar o conteúdo

Tudo fica em [`src/constants.js`](src/constants.js):

- **`STORE_INFO`**: endereço, telefone, horário. Os campos `cnpj`, `openSince` e
  `deliveryDays` estão como `null` e aparecem no site assim que forem preenchidos.
- **`OFFERS`**: a faixa amarela de ofertas da página inicial.
- **`GOOGLE_REVIEWS`**: nota, total e trechos de avaliações **reais** do Google.
  Sem avaliações cadastradas, a seção mostra só o convite para o Google.
- **`PRODUCTS`**: o catálogo. Cada produto tem `ref` (código exibido e enviado no
  WhatsApp), `slug` (URL), `category`, `shape`, `material` e `price` (`null` mostra
  "Consulte o preço").

### Adicionar um produto

1. Salve a foto em `public/imagens/produtos/<slug>.webp` (quadrada, até 800 px, WebP).
2. Adicione a entrada em `PRODUCTS` com o próximo `id` e o `ref`/`slug` correspondentes
   (`PM-F` feminino, `PM-M` masculino, `PM-I` infantil, `PM-U` unissex).

> O formato e o material dos produtos foram classificados a partir das fotos.
> Vale revisar com o estoque.

## SEO

- Título, descrição, canonical e Open Graph por página (`src/hooks/usePageMeta.js`).
- Dados estruturados `Optician` em `index.html` e `Product` em cada página de produto.
- `robots.txt` e `sitemap.xml` (gerado no build a partir do catálogo).
- O domínio usado é `SITE_URL` em `src/constants.js`; ajuste se for outro.

## Deploy

Build estático (`dist/`). O `vercel.json` redireciona as rotas do React para o
`index.html`, assim links diretos como `/catalogo/pm-f001` funcionam. Em outra
hospedagem, configure o mesmo fallback de SPA.

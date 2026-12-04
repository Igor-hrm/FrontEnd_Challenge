# Kurio — Marketplace de NFTs

Frontend responsivo para descoberta e coleção de NFTs, desenvolvido para o Frontend Challenge. O projeto usa dados simulados com MSW; não conecta carteiras reais nem processa pagamentos.

## Stack

- React 18, TypeScript e Vite
- TanStack Router para rotas e estado da URL
- TanStack Query e Axios para estado remoto e REST
- Tailwind CSS e componentes no padrão shadcn/ui
- MSW para APIs simuladas e `socket.io-client` com binding MSW para eventos em tempo real
- Playwright para fluxos E2E e Lighthouse para auditoria

## Requisitos

- Node.js 20 LTS
- npm

## Começar

```bash
npm ci
npm run dev:mock
```

Abra `http://localhost:5173`. `npm run dev` também ativa os mocks por padrão no modo de desenvolvimento. O service worker do MSW fica em `public/mockServiceWorker.js`.

### Variáveis de ambiente

Copie `.env.example` para `.env.local` quando quiser controlar a configuração local:

```bash
cp .env.example .env.local
```

| Variável | Valores | Comportamento |
| --- | --- | --- |
| `VITE_ENABLE_MOCKS` | `true` / `false` | Força a ativação ou desativação do MSW. Sem valor, os mocks são ativados em desenvolvimento e no modo `mock`. |

Não há chaves privadas nem serviços externos obrigatórios para executar a demonstração.

## Contas de demonstração

Na tela de login, use **Entrar como Aurora** ou **Entrar como Igor**. Os atalhos entram sem senha. Para validar o cadastro, crie uma conta de demonstração na própria tela.

Os dados simulados ficam no `localStorage` deste navegador, separados por conta, na chave `kurio:mock-marketplace:v1`. Para limpar e restaurar o cenário inicial, abra o Console do navegador na origem local e execute:

```js
localStorage.removeItem('kurio:mock-marketplace:v1');
location.reload();
```

## Rotas principais

| Rota | Conteúdo |
| --- | --- |
| `/` e `/mercado` | Início e catálogo com busca, filtros e paginação |
| `/mercado/nfts/:id` | Detalhes e edições do NFT |
| `/favoritos` | NFTs favoritos |
| `/carrinho` | Itens, quantidades e cupons (`KURIO30`, `1COMPRA`) |
| `/entrar` e `/cadastro` | Acesso e criação de conta |
| `/perfil` | Dados, avatar e senha |
| `/perfil/carteiras` | Carteiras principal e secundárias |
| `/perfil/atividade` | Inclusões recentes no carrinho e nos favoritos |
| `/perfil/lista-de-interesse` | Lista de NFTs favoritos |
| `/perfil/ofertas` | Desconto demonstrativo nos itens do carrinho |
| `/perfil/suporte` | Contatos de suporte |

Pagamento/pedidos e arquivos baixados ainda não estão implementados. As APIs e eventos são demonstrações locais, não serviços de produção.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev:mock` | Desenvolvimento com MSW |
| `npm run typecheck` | Verificação de tipos TypeScript |
| `npm run build:mock` | Build de demonstração com mocks |
| `npm run preview` | Servir localmente o build criado em `dist` |
| `npm run test:e2e` | Executar os cenários Playwright em Chromium desktop, tablet e mobile |
| `npm run test:e2e:report` | Abrir o relatório HTML mais recente |

Para instalar o navegador de teste em um checkout novo, execute `npx playwright install chromium`.

Para a auditoria Lighthouse, gere e sirva o build primeiro; por exemplo:

```bash
npm run build:mock
npm run preview -- --host 127.0.0.1
npm run audit:lighthouse -- http://127.0.0.1:4173 --view
```

## Deploy no Netlify

O `netlify.toml` configura `npm run build:mock`, publica `dist` e redireciona rotas da aplicação para `index.html`, permitindo acesso direto e refresh em páginas internas.

1. Importe `Igor-hrm/FrontEnd_Challenge` em **Add new site → Import an existing project**.
2. Selecione a branch `main` como branch de produção.
3. Mantenha o comando de build e a pasta de publicação detectados do `netlify.toml` (`npm run build:mock` e `dist`).
4. Inicie o deploy. Não são necessárias variáveis secretas.

## Arquitetura

Veja [ARCHITECTURE.md](./ARCHITECTURE.md) para os contratos REST, estado dos mocks, sessão, cache, eventos em tempo real e decisões de interface.

# Arquitetura do Kurio

## Organização

- `src/app`: composição da aplicação, rotas e páginas com TanStack Router.
- `src/api`: contratos TypeScript e chamadas REST feitas pelo Axios.
- `src/hooks`: integração de estado remoto com TanStack Query.
- `src/components/ui`: componentes de interface no padrão shadcn/ui, adaptados ao tema Kurio.
- `src/components/layout`: estrutura reutilizável de página, como o container de conteúdo.
- `src/mocks`: handlers MSW para REST e tempo real, além de fixtures de demonstração.
- `src/styles`: tokens de cor e tipografia e estilos globais do Tailwind CSS.

## Catálogo e cache

O TanStack Router valida busca, filtros, ordenação e paginação na URL. A chave do TanStack Query inclui esses parâmetros; a consulta chama a API tipada em `src/api/nfts.ts`, que usa Axios. Em desenvolvimento e no build `mock`, o MSW intercepta `/api/nfts` e devolve os dados das fixtures após 900 ms, para demonstrar o estado de carregamento nas interações do catálogo.

As respostas do catálogo incluem as facetas e a faixa de preço calculadas sobre todos os itens. Mudanças de filtros reiniciam a página; estados vazios e erros são apresentados pela interface.

Os cards mostram o preço atual e, quando houver desconto, o `compareAtPriceEth` riscado. A quantidade em estoque continua nos detalhes e nas regras de compra, sem ocupar espaço no card. O helper das fixtures limita os descontos a 40%, e o padrão confere o frame Marketplace no Figma.

Imagens e ícones fora de botões podem reutilizar a classe `interactive-media-scale`; ícones dentro de controles `Button` recebem aumento pelo seletor compartilhado. Imagens crescem 10%, botões e seus ícones crescem 5%, e o toque também ativa o efeito em telas sem hover. A preferência por movimento reduzido remove a transição, mantendo a resposta visual.

## Atualizações em tempo real

`useCatalogRealtime`, montado no layout da aplicação, conecta o Socket.IO Client a `/api/socket.io` usando WebSocket e assina `catalog.subscribe`. O evento `nft.updated` contém ID estável, recurso, NFT, edição, versão, preço e disponibilidade. O cliente ignora versões repetidas ou antigas, atualiza caches de catálogo, detalhe, favoritos e carrinho, e depois os reconcilia com REST.

No modo mock, `src/mocks/realtime.ts` usa `ws.link` do MSW e `toSocketIo` do `@mswjs/socket.io-binding`. A primeira mudança ocorre cinco segundos após a assinatura; as próximas, a cada quinze segundos. A fixture em memória é atualizada antes do evento, então chamadas REST seguintes devolvem o mesmo preço e estoque. Recarregar a página reinicia a sequência de demonstração.

O binding de mocks cobre o namespace padrão e eventos de texto; não simula namespaces personalizados, acknowledgements nem anexos binários. A aplicação usa apenas a parte suportada pelo mock.

## Decisões e etapas pendentes

- O componente `Skeleton` usa shimmer, aparece após 500 ms de carregamento e desativa a animação quando `prefers-reduced-motion: reduce` está ativo. Catálogo, detalhe do NFT e conteúdo/resumo do carrinho reservam dimensões antes da resposta, reduzindo deslocamentos de layout.
- O teste E2E do catálogo verifica skeletons na paginação, filtro por categoria e busca em viewports desktop, tablet e mobile.
- Checkout, pedidos e `order.updated` ainda precisam ser implementados.

## Comandos

- `npm run dev:mock`: iniciar a aplicação com as APIs simuladas.
- `npm run typecheck`: verificar os tipos TypeScript.
- `npm run build:mock`: gerar o build de demonstração com mocks.
- `npm run test:e2e`: executar os testes Playwright do catálogo.
- `npm run audit:lighthouse`: rodar a auditoria Lighthouse quando a configuração de relatórios estiver pronta.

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

Os detalhes são abertos pela rota `/mercado/nfts/$id`, então Mercado permanece ativo ao navegar do catálogo da Home. A rota antiga `/nfts/$id` redireciona para a nova via TanStack Router.

Os cards mostram o preço atual e, quando houver desconto, o `compareAtPriceEth` riscado. A quantidade em estoque continua nos detalhes e nas regras de compra, sem ocupar espaço no card. O helper das fixtures limita os descontos a 40%, e o padrão confere o frame Marketplace no Figma. A rota `/mercado` reutiliza o mesmo catálogo, com filtros na URL e controles próprios de busca e filtro em mobile; a Home mantém o banner e os destaques.

Imagens e ícones fora de botões podem reutilizar a classe `interactive-media-scale`; ícones dentro de controles `Button` recebem aumento pelo seletor compartilhado. Imagens crescem 10%, botões e seus ícones crescem 5%, e o toque também ativa o efeito em telas sem hover. A preferência por movimento reduzido remove a transição, mantendo a resposta visual.

## Carrinho e cache

`/carrinho` é uma página responsiva. No mobile, a lista usa cartões de 100 px no frame de 414 px, com 20 px entre itens; o resumo fica preso na parte inferior e mede 342 px no frame de 896 px. No desktop, o conteúdo tem 1200 px, com tabela de 782 px, resumo de 332 px e 86 px entre eles. O menu mantém Mercado ativo e o breadcrumb mostra Início / Mercado / Carrinho. A tela usa o `Button` shadcn/ui do projeto e o tema Tailwind; o ícone de remoção é o SVG exportado do Figma.

O cliente REST em `src/api/marketplace.ts` tipa as respostas e chama o Axios; o MSW mantém os itens e o cupom no mesmo estado persistido que sustenta o refresh e a mesclagem do carrinho visitante no login.

| Método e caminho | Contrato e resultado |
| --- | --- |
| `GET /api/cart` | Lista `CartLine[]` com NFT, edição e quantidade. |
| `POST /api/cart/items` | Recebe `{ nftId, editionId, quantity? }`; inclui ou soma itens e valida estoque. |
| `PATCH /api/cart/items` | Recebe `{ nftId, editionId, quantity }`; define a quantidade absoluta e rejeita valores fora do estoque. |
| `DELETE /api/cart/items/:nftId/:editionId` | Remove uma linha do carrinho. |
| `GET /api/cart/summary` | Devolve subtotal, desconto, taxa, total e cupom aplicado como ETH decimal em string. |
| `POST /api/cart/coupon` | Recebe `{ code }`; devolve `{ code, discountPercent }` ou erro HTTP para cupom inválido, expirado ou carrinho vazio. |
| `DELETE /api/cart/coupon` | Remove o cupom aplicado. |

As chaves do TanStack Query separam carrinho e resumo por sessão (`guest` ou token). Alterar quantidade atualiza a lista de forma otimista e restaura o valor anterior se a API falhar; depois, lista e resumo são invalidados para reconciliar os valores. O resumo é calculado no mock com inteiros de wei, evitando ponto flutuante. `KURIO10` e `LANCAMENTO` são códigos de demonstração; `EXPIRADO` e códigos desconhecidos retornam erros distintos.

O botão de finalizar leva ao acesso de demonstração e preserva `/pagamento` como retorno. A rota de pagamento informa que a seleção de carteira e a confirmação do pedido ainda não estão implementadas; ela não simula uma compra bem-sucedida.

## Atualizações em tempo real

`useCatalogRealtime`, montado no layout da aplicação, conecta o Socket.IO Client a `/api/socket.io` usando WebSocket e assina `catalog.subscribe`. O evento `nft.updated` contém ID estável, recurso, NFT, edição, versão, preço e disponibilidade. O cliente ignora versões repetidas ou antigas, atualiza caches de catálogo, detalhe, favoritos e carrinho, e depois os reconcilia com REST.

No modo mock, `src/mocks/realtime.ts` usa `ws.link` do MSW e `toSocketIo` do `@mswjs/socket.io-binding`. A primeira mudança ocorre cinco segundos após a assinatura; as próximas, a cada quinze segundos. A fixture em memória é atualizada antes do evento, então chamadas REST seguintes devolvem o mesmo preço e estoque. Recarregar a página reinicia a sequência de demonstração.

O binding de mocks cobre o namespace padrão e eventos de texto; não simula namespaces personalizados, acknowledgements nem anexos binários. A aplicação usa apenas a parte suportada pelo mock.

## Decisões e etapas pendentes

- O componente `Skeleton` usa shimmer, aparece durante o carregamento e permanece visível por pelo menos 500 ms, inclusive em respostas rápidas. A animação respeita `prefers-reduced-motion: reduce`. Catálogo, detalhe do NFT e conteúdo/resumo do carrinho reservam dimensões antes da resposta, reduzindo deslocamentos de layout.
- Os testes E2E verificam skeletons na paginação, filtro por categoria e busca, além de garantir que imagens do catálogo não invadam o texto em telas estreitas. Os testes do carrinho cobrem quantidade, cupons, resumo, persistência, login visitante, estado vazio, breadcrumb, ícone de remoção e dimensões de desktop e mobile.
- Checkout, pedidos e `order.updated` ainda precisam ser implementados.

## Comandos

- `npm run dev:mock`: iniciar a aplicação com as APIs simuladas.
- `npm run typecheck`: verificar os tipos TypeScript.
- `npm run build:mock`: gerar o build de demonstração com mocks.
- `npm run test:e2e`: executar os testes Playwright do catálogo, detalhe e carrinho.
- `npm run audit:lighthouse`: rodar a auditoria Lighthouse quando a configuração de relatórios estiver pronta.

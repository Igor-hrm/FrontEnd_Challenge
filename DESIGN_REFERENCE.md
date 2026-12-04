# Referência visual do Figma

Arquivo de referência: [Frontend Challenge — Marketplace de NFTs GreenMint](https://www.figma.com/design/Ff0SksUi7UFtPWUO8kyNtw/Frontend-Challenge?node-id=0-1).

Esta referência registra propriedades lidas no inspetor do Figma em modo somente leitura. Ela complementa o `README.md`: o README define os requisitos e comportamentos do desafio; o Figma orienta a composição e a aparência. Nenhuma tela, comentário ou propriedade foi editada.

## Tokens confirmados

| Uso | Nome no Figma | Valor |
| --- | --- | --- |
| Fundo/base de tela | `Color/Ink` | `#140D0A` |
| Texto/foreground | `Color/Foreground` | `#F5F1EB` |
| Ação primária | `Color/Primary` | `#D28A4C` |

Os estilos de cor do inspetor estão centralizados em `src/styles/design-tokens.js`. `bg-surface` usa Surface Card, `text-copy-secondary` usa Text/Secondary e `border-border-soft` usa Border Soft. Para Text/Primary, o inspetor mostra a amostra e descreve um creme legado. O projeto usa o valor confirmado de Foreground como aproximação.

## Tipografia confirmada

| Elemento observado | Estilo | Tamanho | Peso | Altura de linha | Espaçamento | Cor |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Wordmark `KURIO` | `Body/14 Bold` | 14px | 700 | 100% | 10% | `#F5F1EB` |
| Link de navegação (`Mercado`, `Criadores`, `Aprenda`) | `Body Large/16 Regular` | 16px | 400 | 100% | 0% | `#F5F1EB` |

Os contornos de KURIO exportados pelo Figma coincidem com o arquivo oficial de Roboto Mono Bold. A versão variável de Roboto Mono é servida localmente com a licença OFL em `public/fonts`. Os 59 estilos dos grupos Display, Heading, Title, Body Large, Body, Caption e Tiny estão em `src/styles/design-tokens.js` e viram utilitários como `text-display-43-bold` e `text-body-14-regular-24`. Ajustes pontuais permanecem no componente. Por exemplo, o espaçamento do letreiro usa `tracking-[0.1em]`.

## Telas e dimensões

As larguras e alturas abaixo são valores do frame no Figma. Frames com altura `Hug` podem crescer conforme o conteúdo; não os trate como alturas fixas de viewport.

| Tela | Frame | Layout | Padding medido | Gap | Fundo/forma |
| --- | ---: | --- | --- | ---: | --- |
| Desktop / Início | 1440 × 3668px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Detalhes do NFT | 1440 × Hug 2246px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Carrinho de NFTs | 1440 × Hug 1754px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Pagamento | 1440 × Hug 1657px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Confirmação de Pedido | 1440 × Hug 1657px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Cadastro | 1440 × Hug 1981px | Vertical | 24px topo, 120px laterais | 96px | `#140D0A` |
| Desktop / Login | 1440 × Hug 1981px | Vertical | 24px topo, 120px laterais | 96px | `#140D0A` |
| Desktop / Perfil do Colecionador | 1440 × 1080px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Desktop / Carteiras | 1440 × 1080px | Vertical | 24px topo/baixo, 120px laterais | 96px | `#140D0A` |
| Mobile / Início | 414 × 896px | Vertical | 40px topo, 24px laterais | 16px | `#140D0A`, raio 40px |
| Mobile / Cadastro | 414 × 896px | Vertical | 80px topo, 28px laterais, 24px embaixo | 40px | `#140D0A`, raio 40px |
| Mobile / Login | 414 × 896px | Vertical | 80px topo, 28px laterais, 24px embaixo | 40px | `#140D0A`, raio 40px |
| Mobile / Pagamento | 414 × 896px | Vertical | 32px topo/baixo, 28px laterais | não definido no frame | `#140D0A`, raio 40px |
| Mobile / Carrinho de NFTs | 414 × 896px | Vertical | 32px topo | 4px | `#140D0A`, raio 40px |
| Mobile / Detalhes do NFT | 414 × 896px | Vertical | sem padding reportado no frame | não reportado | `#140D0A`, raio 40px |

Os frames desktop usam 1440px de largura; os mobile usam 414px. O README também pede validação de responsividade em 390, 768 e 1440px.

## Início desktop: estrutura observada

| Bloco | Medida/layout |
| --- | --- |
| `Top` | 1200px de largura, altura Hug 527px, fluxo vertical, gap 32px |
| `Header Row` | 1200px de largura, altura Hug 45px, horizontal, `space-between` |
| `Logo` | 160 × 34.3px |
| Wordmark `KURIO` | 48 × 18px; top 8.15px dentro do logo |
| `Nav` | 401px de largura Hug, altura 45px, horizontal, gap 40px |
| `Header Actions` | 207px de largura Hug, altura 35px, horizontal, gap 28px |
| Botão `Login` | 100 × 35px, raio 6px, fundo `#D28A4C` |
| `Hero` | 1200 × 450px, fluxo horizontal, padding esquerdo 40px |
| Conteúdo interno do hero (`Frame 137`) | 1160 × 450px, horizontal, `space-between` |
| `Products` | 1200px de largura, altura Hug 1373px, horizontal, gap 48px |
| `Promos` | 1200px de largura, altura Hug 250px, horizontal |
| `Blog` | 1200px de largura, altura Hug 476px, vertical, gap 40px |
| `Footer` | 1200px de largura, altura Hug 610px, vertical |

O componente `Header Row` tem anotação no Figma: marca KURIO, navegação de quatro itens, busca, carrinho com contador e botão de login. O componente recebe `Active` (Home ou Market) e `Badge Count` (quantidade no carrinho). A linha divisória fina fica no frame hospedeiro, não dentro do componente.

## Padrão responsivo recomendado

O README pede que a interface funcione nos viewports de 390px, 768px e 1440px. Vamos construir mobile first: as classes sem prefixo definem o mobile; `md:` cobre tablet a partir de 768px; `xl:` trata desktop amplo a partir de 1280px. Os breakpoints `md` e `xl` são os padrões do Tailwind. O layout deve continuar fluido entre esses pontos, sem depender somente dos três tamanhos de avaliação.

| Regra | Padrão inicial |
| --- | --- |
| Conteúdo principal | largura fluida com `w-full`; em desktop, centralizar em `max-w-[1200px]` |
| Gutter | 24px no mobile; ampliar no tablet; desktop de 1440px resulta em 120px de cada lado com container de 1200px |
| Catálogo | 2 colunas no mobile e 3 a partir do tablet. Em desktop, a barra de filtros fica ao lado da grade |
| Seções | empilhar no mobile; usar colunas/áreas de grid em telas maiores quando a composição do Figma pedir |
| Espaçamento | usar escala consistente de Tailwind e ajustar por breakpoint às medidas observadas no Figma |
| Conteúdo que não cabe | permitir quebra ou rolagem horizontal somente quando o próprio design mostrar uma faixa/carrossel |

As duas colunas no mobile e as três no desktop seguem as telas iniciais do Figma. As três colunas no tablet são uma adaptação intermediária, pois o Figma não traz um frame tablet.

## Artes do catálogo

Os quatro PNGs em `public/nfts` foram recortados da exportação em escala 1x da camada Product Grid no Figma. Os mocks reaproveitam esses arquivos nos itens adicionais do catálogo.

### Convenção de estilo no React/Tailwind

- Escrever primeiro as classes mobile e acrescentar variantes responsivas (`md:` / `xl:`) apenas onde o layout muda.
- Compartilhar apresentação por componentes React pequenos (por exemplo, `NftCard` e `ProductGrid`), sem repetir blocos de classes em várias páginas.
- Guardar cores, tipografia e demais valores repetidos como tokens do tema/CSS variables, e usar nomes semânticos (`canvas`, `foreground`, `primary`) ligados aos valores confirmados do Figma.
- Para variantes de componentes compartilhados, usar `class-variance-authority` (CVA), padrão compatível com shadcn/ui, junto de uma função `cn` para combinar classes. Para estilos específicos e extensos, um arquivo CSS próprio continua possível; CSS Modules não são necessários apenas para criar mixins de breakpoint.
- Evitar espalhar `@apply`: ele não substitui a composição de componentes e tende a esconder quais estilos variam em cada breakpoint.

Exemplo da grade implementada:

```tsx
<ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:gap-x-8 xl:gap-y-12">
  {items.map((item) => <NftCard key={item.id} nft={item} />)}
</ul>
```

Na Home, a faixa do diário editorial foi adaptada para destaques do catálogo. Os cards direcionam aos detalhes dos NFTs disponíveis na simulação.

A Home e o detalhe usam mensagens de carregamento por decisão do projeto. O enunciado original pede skeletons com shimmer.

## Observações de revisão no Figma

- Um comentário aponta três versões do grid de produtos (frames 206, 230 e 231) e recomenda usar o frame 206 como padrão porque os outros têm inconsistências. Seguir essa recomendação ao montar o catálogo.
- Um comentário pergunta se a galeria/carrossel de imagens troca automaticamente ou somente após clique. O comportamento não está confirmado pelo comentário; conferir o protótipo antes de decidir.
- Um comentário sugere `WalletConnect` como primeira opção de carteira e rede no pagamento mobile, por comparação com o protótipo. Tratar como observação de revisão e validar o fluxo do protótipo.

## Limites desta captura

Esta leitura confirmou os frames, medidas gerais e propriedades do cabeçalho, navegação e botão principal. Nem todos os componentes internos e estilos de cada tela foram inspecionados. Consultar o Figma novamente para propriedades específicas antes de implementar detalhes ainda não listados aqui.

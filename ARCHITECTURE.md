# Arquitetura inicial

Esta etapa prepara a base do desafio. Fluxos de catálogo, conta, carrinho, checkout, rede e dados ainda não foram implementados.

## Organização

- `src/app`: aplicação e roteamento com TanStack Router.
- `src/components/ui`: componentes de interface reutilizáveis, inspirados no padrão de componentes do shadcn/ui.
- `src/lib`: utilitários compartilhados.
- `src/styles`: estilos globais e diretivas Tailwind CSS.
- `src/main.tsx`: ponto de entrada e configuração inicial do TanStack Query.

## Decisões desta etapa

- React, TypeScript e Vite seguem a base do projeto `react_phone-catalog`.
- TanStack Router, TanStack Query, Axios e Socket.IO Client estão declarados para a stack do desafio; os adaptadores de rede e eventos serão implementados em etapas futuras.
- Os componentes `Button`, `Badge`, `Card` e `Container` são primitivos visuais sem regras de negócio.
- O tema atual é provisório. A referência do Figma não foi possível de visualizar durante esta etapa; tipografia, cores e composição devem ser ajustadas quando os frames estiverem disponíveis.
- MSW, Playwright e Lighthouse serão adicionados quando começarem as camadas de mock, teste e auditoria.

## Execução

Após instalar as dependências, use `npm run dev` para desenvolvimento, `npm run typecheck` para checagem de tipos e `npm run build` para gerar a versão de produção.

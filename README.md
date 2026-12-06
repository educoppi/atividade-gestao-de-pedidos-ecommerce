# Sistema de Gestão de Pedidos para E-commerce (Front-end)

Interface web em React para cadastro de produtos e clientes, catálogo, carrinho, checkout com
pagamento simulado e acompanhamento de pedidos.

**Aplicação publicada:** _ainda não publicada_. Após habilitar o GitHub Pages (veja
[Deploy](#deploy)), o endereço será
`https://educoppi.github.io/atividade-gestao-de-pedidos-ecommerce/`.

## Tecnologias

React 19, React Router, Context API, Tailwind CSS 4, Vite, Vitest, React Testing Library,
Playwright, axe-core, ESLint, Prettier e GitHub Actions.

## Instalação

Pré-requisitos: Node.js 22 ou superior e NPM.

```bash
git clone https://github.com/educoppi/atividade-gestao-de-pedidos-ecommerce.git
cd atividade-gestao-de-pedidos-ecommerce
npm install
npm run dev
```

Abra `http://localhost:5173`.

## Scripts NPM

| Script                 | O que faz                                         |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                       |
| `npm run build`        | Gera a versão de produção em `dist/`              |
| `npm run preview`      | Serve a versão de produção localmente             |
| `npm run lint`         | Análise estática com ESLint                       |
| `npm run format`       | Formata o código com Prettier                     |
| `npm run format:check` | Confere a formatação                              |
| `npm test`             | Testes unitários e de componentes (Vitest)        |
| `npm run test:e2e`     | Fluxos ponta a ponta e auditoria axe (Playwright) |

Antes do primeiro `test:e2e`, instale o navegador: `npx playwright install chromium`.

## Estrutura

```
src/
  components/   componentes reutilizáveis (ui/ e layout/)
  contexts/     estado compartilhado: carrinho e avisos
  hooks/        useAsync e useForm
  pages/        uma página por rota
  services/     acesso à API e API simulada
  utils/        validações, máscaras, formatação e regras do carrinho
tests/e2e/      fluxos ponta a ponta e auditoria de acessibilidade
docs/           manual do usuário e relatórios
```

## API

Sem configuração, a aplicação usa uma **API simulada** no próprio navegador, com os dados salvos
no `localStorage`. Para usar o back-end real, copie `.env.example` para `.env` e informe:

```
VITE_API_URL=http://localhost:8080
```

Endpoints esperados: `/api/produtos`, `/api/clientes`, `/api/pedidos` e `/api/pagamentos`. Os
formatos dos dados estão no [relatório técnico](docs/relatorio-tecnico.md#integração-com-a-api).

### Regras do pagamento simulado

| Forma                     | Resultado | Status do pedido |
| ------------------------- | --------- | ---------------- |
| Pix                       | Aprovado  | Pago             |
| Boleto                    | Pendente  | Pendente         |
| Cartão com final `0000`   | Recusado  | Cancelado        |
| Cartão com qualquer outro | Aprovado  | Pago             |

Use apenas dados fictícios. Para testar, `4111 1111 1111 1111` é aprovado.

## Deploy

O workflow `.github/workflows/deploy.yml` publica a branch `main` no GitHub Pages. Em
**Settings → Pages → Build and deployment**, escolha **GitHub Actions** como origem. No plano
gratuito, o Pages exige repositório público.

## Documentação

- [Manual do usuário](docs/manual-do-usuario.md)
- [Relatório técnico](docs/relatorio-tecnico.md)
- [Relatório de acessibilidade](docs/relatorio-acessibilidade.md)

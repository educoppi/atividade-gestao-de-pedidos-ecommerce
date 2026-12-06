# Relatório técnico

## Organização dos componentes

- **`components/ui`**: peças genéricas, sem regra de negócio (`Button`, `Card`, `Table`,
  `FormField`, `ConfirmDialog`, `Feedback`, `PageHeader`).
- **`components`**: peças do domínio (`ProductCard`, `StatusBadge`, `StockBadge`,
  `StatusTimeline`).
- **`pages`**: uma por tela; buscam os dados e compõem os componentes.
- **`utils`**: regras em funções puras, testáveis sem renderizar a interface.

Composição é usada em `Card`, `PageHeader`, `ConfirmDialog` e `AsyncContent`, que recebem o
conteúdo por `children`.

## Gerenciamento de estado

| Estado                   | Solução                    | Motivo                                  |
| ------------------------ | -------------------------- | --------------------------------------- |
| Carrinho                 | Context API + `useReducer` | Usado em várias telas; salvo localmente |
| Avisos de sucesso e erro | Context API                | Disparados de qualquer tela             |
| Dados da API             | Hook `useAsync`            | Carregamento e erro padronizados        |
| Formulários              | Hook `useForm`             | Campos controlados, máscara e validação |
| Filtros                  | Parâmetros da URL          | Mantidos ao voltar e compartilháveis    |

Uma biblioteca externa de estado não se justifica neste tamanho de projeto.

## Rotas

| Rota                                                                    | Tela                 |
| ----------------------------------------------------------------------- | -------------------- |
| `/`                                                                     | Catálogo             |
| `/produtos/:id`                                                         | Detalhe do produto   |
| `/carrinho`                                                             | Carrinho             |
| `/checkout`                                                             | Checkout e resultado |
| `/pedidos`, `/pedidos/:id`                                              | Lista e detalhe      |
| `/clientes`, `/clientes/novo`, `/clientes/:id/editar`                   | Clientes             |
| `/admin/produtos`, `/admin/produtos/novo`, `/admin/produtos/:id/editar` | Administração        |
| `*`                                                                     | Página 404           |

Todas compartilham o `Layout` (cabeçalho, menu e rodapé). Ao trocar de rota, o foco vai para o
conteúdo principal.

## Framework CSS: Tailwind CSS

- Abordagem _mobile-first_ nativa, com os prefixos `sm:`, `md:`, `lg:` e `xl:`.
- O CSS gerado contém apenas as classes usadas.
- Dá controle direto sobre foco visível e contraste.
- A repetição de classes é resolvida com componentes React.

O Bootstrap entregaria componentes prontos mais rapidamente, mas com visual padronizado e CSS
não utilizado.

## Integração com a API

As páginas chamam funções de `services/`, que passam por `services/api.js`. Sem `VITE_API_URL`,
as chamadas vão para `mockApi.js`; com a variável definida, usam `fetch`. A troca não exige
alteração nas páginas, desde que o back-end siga os formatos abaixo.

| Recurso            | Campos                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Produto            | `id, nome, categoria, preco, estoque, descricao, imagem`                                                          |
| Cliente            | `id, nome, email, cpf, telefone, cep, logradouro, numero, cidade, uf`                                             |
| Novo pedido (POST) | `clienteId, endereco, itens[{produtoId, quantidade}]`                                                             |
| Pedido             | `id, clienteId, clienteNome, endereco, itens, total, status, formaPagamento, criadoEm, historico[{status, data}]` |
| Pagamento (POST)   | envia `pedidoId, forma, finalCartao`; recebe `pedidoId, resultado`                                                |
| Erro               | `mensagem` (ou `message`) com o status HTTP adequado                                                              |

Esse contrato é uma proposta e precisa ser alinhado com a equipe de back-end.

Preço, total e estoque são decididos pela API, nunca pelo navegador. Do cartão fictício, apenas
os quatro últimos dígitos são enviados.

## Testes

- **Unitários:** validações, carrinho, filtros e regras da API simulada.
- **Componentes:** `ProductCard`, `FormField`, `ConfirmDialog` e integração do `App`.
- **Ponta a ponta:** compra por Pix, cartão recusado, boleto e cancelamento, persistência do
  carrinho, filtros, CRUD de produto, cadastro de cliente, 404 e menu no celular.
- **Acessibilidade:** auditoria com axe-core em 11 telas, em 375 px e 1280 px, que falha se houver
  violação das regras WCAG 2.1 A/AA.

O workflow `ci.yml` executa lint, formatação, testes, build e fluxos ponta a ponta.

## Limitações conhecidas

- A área administrativa não tem autenticação.
- Os dados da API simulada existem apenas no navegador de quem acessa.
- Se um preço mudar com o item já no carrinho, o carrinho mostra o valor antigo; o pedido usa o
  valor atual do cadastro.
- Não há paginação nas listagens.

# Relatório de acessibilidade

Referência: WCAG 2.1, nível AA.

## Método e alcance

A acessibilidade foi verificada de três formas:

1. **Lighthouse 13.7** (categoria _Accessibility_, perfil celular) nas 11 telas principais.
2. **axe-core 4.14** (regras WCAG 2.0/2.1 A e AA e boas práticas) nas mesmas telas, em 375 px e
   1280 px. Essa auditoria virou teste automatizado: `tests/e2e/acessibilidade.spec.js` roda no
   CI a cada push e falha se aparecer qualquer violação.
3. Uma **verificação própria com script em Playwright e Chromium**, em 13 rotas e três larguras
   (375, 768 e 1280 px), para foco, teclado e contraste.

As telas de carrinho, checkout e detalhe do pedido foram auditadas com um item no carrinho e um
pedido criado, para avaliar o conteúdo real e não o estado vazio.

## Resultados da auditoria automatizada (Lighthouse e axe)

| Tela                | Lighthouse (antes) | axe (antes)       | Lighthouse (depois) | axe (depois) |
| ------------------- | ------------------ | ----------------- | ------------------- | ------------ |
| Catálogo            | 100                | 1 regra, 8 botões | 100                 | 0 violações  |
| Detalhe do produto  | 100                | 0 violações       | 100                 | 0 violações  |
| Carrinho            | 100                | 0 violações       | 100                 | 0 violações  |
| Checkout            | 100                | 0 violações       | 100                 | 0 violações  |
| Pedidos             | 100                | 0 violações       | 100                 | 0 violações  |
| Detalhe do pedido   | 100                | 0 violações       | 100                 | 0 violações  |
| Clientes            | 100                | 0 violações       | 100                 | 0 violações  |
| Cadastro de cliente | 100                | 0 violações       | 100                 | 0 violações  |
| Gestão de produtos  | 100                | 0 violações       | 100                 | 0 violações  |
| Cadastro de produto | 100                | 0 violações       | 100                 | 0 violações  |
| Página 404          | 100                | 0 violações       | 100                 | 0 violações  |

O problema do catálogo também aparecia no Lighthouse como auditoria reprovada
(`label-content-name-mismatch`), mas essa auditoria ainda não conta para a pontuação, por isso a
nota já era 100.

## Resultados da verificação própria

| Item                                            | Resultado                      |
| ----------------------------------------------- | ------------------------------ |
| Idioma da página declarado                      | Sem problemas                  |
| Um título `h1` por tela                         | Sem problemas                  |
| Imagens com texto alternativo                   | Sem problemas                  |
| Campos com rótulo                               | Sem problemas                  |
| Botões e links com nome                         | Sem problemas                  |
| Contraste de texto (911 medições)               | Menor razão: 6,42:1 (mín. 4,5) |
| Foco visível via Tab (4 telas)                  | Sem problemas                  |
| Diálogo: foco entra, Esc fecha e o foco retorna | Sem problemas                  |
| Foco vai ao conteúdo ao trocar de rota          | Sem problemas                  |
| Rolagem horizontal da página                    | 1 problema, corrigido          |

## Correções realizadas

- **Botão "Adicionar ao carrinho" no catálogo** (critério 2.5.3, _Label in Name_; impacto
  "sério" no axe): o `aria-label` era "Adicionar Mouse sem Fio ao carrinho", que não contém o
  texto visível "Adicionar ao carrinho". Quem usa comando de voz e fala o texto que vê não
  conseguia acionar o botão. O `aria-label` foi removido e o nome do produto passou a ser um
  trecho só para leitores de tela: o nome acessível agora é "Adicionar ao carrinho (Mouse sem
  Fio)", que começa com o texto visível e continua distinguindo os botões entre si.
- **Detalhe do pedido em 375 px:** a tabela alargava a página em 24 px (critério 1.4.10,
  _Reflow_). A coluna recebeu `min-w-0`, e a rolagem ficou restrita à tabela.

## Recursos implementados

- HTML semântico (`header`, `nav`, `main`, `footer`, listas e tabelas com `caption`).
- Link "Pular para o conteúdo".
- Erros ligados aos campos com `aria-invalid` e `aria-describedby`; foco no primeiro inválido.
- Avisos anunciados por região `aria-live`.
- Menu com `aria-expanded`; etapa atual do pedido com `aria-current`.
- Status indicado por texto, não apenas por cor.
- Respeito à preferência por movimento reduzido.

## Como repetir a auditoria

- **axe:** `npm run test:e2e` (os testes de acessibilidade rodam junto com os fluxos).
- **Lighthouse:** rode `npm run build` e `npm run preview`, abra o DevTools do Chrome, vá em
  **Lighthouse**, marque **Accessibility** e analise a página.

Também vale testar com um leitor de tela (NVDA), o que não foi feito.

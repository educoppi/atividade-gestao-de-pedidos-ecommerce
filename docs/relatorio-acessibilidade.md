# Relatório de acessibilidade

Referência: WCAG 2.1, nível AA.

## Método e alcance

Foi usada uma **verificação própria com script em Playwright e Chromium**, em 13 rotas e três
larguras (375, 768 e 1280 px). Ela é mais limitada que uma ferramenta dedicada.

> **Pendente:** a auditoria com Lighthouse ou axe DevTools ainda não foi executada.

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

## Correção realizada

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

## Como completar a auditoria

1. Rode `npm run build` e `npm run preview`.
2. No Chrome, abra o DevTools, vá em **Lighthouse** e marque **Accessibility** (ou use a
   extensão axe DevTools).
3. Audite as telas abaixo, registre os resultados e as correções feitas.

| Tela                | Pontuação / violações | Correções |
| ------------------- | --------------------- | --------- |
| Catálogo            |                       |           |
| Detalhe do produto  |                       |           |
| Checkout            |                       |           |
| Detalhe do pedido   |                       |           |
| Cadastro de cliente |                       |           |
| Gestão de produtos  |                       |           |

Também vale testar com um leitor de tela (NVDA), o que não foi feito.

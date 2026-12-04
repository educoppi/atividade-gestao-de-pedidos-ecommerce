/**
 * Regras do carrinho em funções puras: fáceis de testar sem renderizar telas.
 * Cada item: { produtoId, nome, preco, imagem, estoque, quantidade }
 */
const limitar = (quantidade, estoque) =>
  Math.max(1, Math.min(Math.trunc(quantidade) || 1, estoque));

export function cartReducer(itens, acao) {
  switch (acao.type) {
    case 'adicionar': {
      const { produto, quantidade = 1 } = acao;
      if (produto.estoque <= 0) return itens;
      const existente = itens.find((i) => i.produtoId === produto.id);
      const item = {
        produtoId: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        imagem: produto.imagem,
        estoque: produto.estoque,
        quantidade: limitar((existente?.quantidade ?? 0) + quantidade, produto.estoque),
      };
      return existente
        ? itens.map((i) => (i.produtoId === produto.id ? item : i))
        : [...itens, item];
    }
    case 'alterarQuantidade':
      return itens.map((i) =>
        i.produtoId === acao.produtoId
          ? { ...i, quantidade: limitar(acao.quantidade, i.estoque) }
          : i,
      );
    case 'remover':
      return itens.filter((i) => i.produtoId !== acao.produtoId);
    case 'limpar':
      return [];
    default:
      return itens;
  }
}

/** Soma em centavos para evitar erros de ponto flutuante. */
export const subtotalItem = (item) => (Math.round(item.preco * 100) * item.quantidade) / 100;

export const totalCarrinho = (itens) =>
  itens.reduce((soma, item) => soma + Math.round(subtotalItem(item) * 100), 0) / 100;

export const quantidadeDeItens = (itens) => itens.reduce((soma, i) => soma + i.quantidade, 0);

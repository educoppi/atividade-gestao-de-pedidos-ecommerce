import { describe, expect, it } from 'vitest';
import { cartReducer, quantidadeDeItens, totalCarrinho } from './cart.js';
import { filtrarProdutos } from './filtros.js';

const produto = { id: 1, nome: 'Mouse', preco: 0.1, estoque: 3, imagem: '' };

describe('carrinho', () => {
  it('soma quantidades sem ultrapassar o estoque', () => {
    let itens = cartReducer([], { type: 'adicionar', produto, quantidade: 2 });
    itens = cartReducer(itens, { type: 'adicionar', produto, quantidade: 5 });
    expect(itens).toHaveLength(1);
    expect(quantidadeDeItens(itens)).toBe(3);
  });

  it('calcula o total sem erro de ponto flutuante', () => {
    const itens = cartReducer([], { type: 'adicionar', produto, quantidade: 3 });
    expect(totalCarrinho(itens)).toBe(0.3);
  });

  it('não aceita quantidade menor que 1 e permite remover', () => {
    let itens = cartReducer([], { type: 'adicionar', produto });
    itens = cartReducer(itens, { type: 'alterarQuantidade', produtoId: 1, quantidade: 0 });
    expect(itens[0].quantidade).toBe(1);
    expect(cartReducer(itens, { type: 'remover', produtoId: 1 })).toEqual([]);
  });

  it('ignora produto esgotado', () => {
    const esgotado = { ...produto, estoque: 0 };
    expect(cartReducer([], { type: 'adicionar', produto: esgotado })).toEqual([]);
  });
});

describe('filtros do catálogo', () => {
  const produtos = [
    { nome: 'Caixa de Som', categoria: 'Áudio', preco: 129 },
    { nome: 'Monitor', categoria: 'Monitores', preco: 899 },
  ];

  it('busca sem diferenciar maiúsculas e filtra por preço e categoria', () => {
    expect(filtrarProdutos(produtos, { busca: 'CAIXA' })).toHaveLength(1);
    expect(filtrarProdutos(produtos, { busca: '', precoMin: '500' })).toHaveLength(1);
    expect(filtrarProdutos(produtos, { busca: '', categoria: 'Áudio' })).toHaveLength(1);
    expect(filtrarProdutos(produtos, { busca: 'monitor', precoMax: '100' })).toHaveLength(0);
  });
});

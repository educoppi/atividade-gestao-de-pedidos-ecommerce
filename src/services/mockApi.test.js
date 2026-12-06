import { beforeEach, describe, expect, it } from 'vitest';
import { mockRequest, reiniciarBanco } from './mockApi.js';

const criar = (quantidade = 2, extra = {}) =>
  mockRequest('POST', '/api/pedidos', {
    clienteId: 1,
    endereco: 'Rua A, 1',
    itens: [{ produtoId: 2, quantidade, ...extra }],
  });

const estoque = async () => (await mockRequest('GET', '/api/produtos/2')).data.estoque;

const pagar = (pedidoId, forma, finalCartao) =>
  mockRequest('POST', '/api/pagamentos', { pedidoId, forma, finalCartao });

describe('API simulada', () => {
  beforeEach(() => reiniciarBanco());

  it('reserva o estoque e usa o preço do cadastro', async () => {
    const { status, data } = await criar(2, { preco: 1 });
    expect(status).toBe(201);
    expect(data.total).toBe(179.8);
    expect(await estoque()).toBe(28);
  });

  it('aprova Pix e deixa boleto pendente', async () => {
    const primeiro = (await criar()).data;
    expect((await pagar(primeiro.id, 'pix')).data.resultado).toBe('aprovado');
    const segundo = (await criar()).data;
    expect((await pagar(segundo.id, 'boleto')).data.resultado).toBe('pendente');
    expect((await mockRequest('GET', `/api/pedidos/${segundo.id}`)).data.status).toBe('pendente');
  });

  it('recusa cartão com final 0000 e devolve o estoque', async () => {
    const pedido = (await criar()).data;
    expect((await pagar(pedido.id, 'cartao', '0000')).data.resultado).toBe('recusado');
    expect(await estoque()).toBe(30);
  });

  it('impede venda acima do estoque', async () => {
    expect((await criar(999)).status).toBe(409);
  });

  it('impede salto de status', async () => {
    const pedido = (await criar()).data;
    const resposta = await mockRequest('PATCH', `/api/pedidos/${pedido.id}`, {
      status: 'entregue',
    });
    expect(resposta.status).toBe(409);
  });

  it('impede CPF repetido', async () => {
    const original = (await mockRequest('GET', '/api/clientes/1')).data;
    const resposta = await mockRequest('POST', '/api/clientes', { ...original, id: undefined });
    expect(resposta.status).toBe(409);
  });
});

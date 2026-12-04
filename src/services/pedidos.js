import { request } from './api.js';

export const listarPedidos = () => request('/api/pedidos');
export const buscarPedido = (id) => request(`/api/pedidos/${id}`);
export const criarPedido = (pedido) => request('/api/pedidos', { method: 'POST', body: pedido });
export const atualizarStatus = (id, status) =>
  request(`/api/pedidos/${id}`, { method: 'PATCH', body: { status } });
export const pagarPedido = (pagamento) =>
  request('/api/pagamentos', { method: 'POST', body: pagamento });

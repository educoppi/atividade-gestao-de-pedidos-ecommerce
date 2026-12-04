import { request } from './api.js';

export const listarProdutos = () => request('/api/produtos');
export const buscarProduto = (id) => request(`/api/produtos/${id}`);
export const criarProduto = (produto) =>
  request('/api/produtos', { method: 'POST', body: produto });
export const atualizarProduto = (id, produto) =>
  request(`/api/produtos/${id}`, { method: 'PUT', body: produto });
export const excluirProduto = (id) => request(`/api/produtos/${id}`, { method: 'DELETE' });

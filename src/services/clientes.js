import { request } from './api.js';

export const listarClientes = () => request('/api/clientes');
export const buscarCliente = (id) => request(`/api/clientes/${id}`);
export const criarCliente = (cliente) =>
  request('/api/clientes', { method: 'POST', body: cliente });
export const atualizarCliente = (id, cliente) =>
  request(`/api/clientes/${id}`, { method: 'PUT', body: cliente });

/**
 * Único ponto de comunicação com o back-end.
 * Sem VITE_API_URL, as chamadas vão para a API simulada (mockApi.js).
 */
import { mockRequest } from './mockApi.js';

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  if (!BASE_URL) {
    const { status, data } = await mockRequest(method, path, body);
    if (status >= 400) throw new ApiError(data?.mensagem ?? 'Erro na requisição.', status);
    return data;
  }

  let resposta;
  try {
    resposta = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor.', 0);
  }

  const data = resposta.status === 204 ? null : await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ApiError(data?.mensagem ?? data?.message ?? 'Erro na requisição.', resposta.status);
  }
  return data;
}

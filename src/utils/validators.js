import { somenteDigitos } from './masks.js';

export function emailValido(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Valida o CPF conferindo os dois dígitos verificadores. */
export function cpfValido(cpf = '') {
  const d = somenteDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;

  const digito = (tamanho) => {
    let soma = 0;
    for (let i = 0; i < tamanho; i += 1) soma += Number(d[i]) * (tamanho + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

export const cepValido = (cep = '') => somenteDigitos(cep).length === 8;

export function telefoneValido(telefone = '') {
  const d = somenteDigitos(telefone);
  return d.length === 10 || d.length === 11;
}

const vazio = (v) => String(v ?? '').trim() === '';

export function validarProduto(p) {
  const erros = {};
  if (vazio(p.nome)) erros.nome = 'Informe o nome do produto.';
  if (vazio(p.categoria)) erros.categoria = 'Informe a categoria.';
  if (vazio(p.descricao)) erros.descricao = 'Informe a descrição.';
  if (vazio(p.preco) || !(Number(p.preco) > 0)) erros.preco = 'Informe um preço maior que zero.';
  if (vazio(p.estoque) || !Number.isInteger(Number(p.estoque)) || Number(p.estoque) < 0)
    erros.estoque = 'Informe um estoque inteiro, igual ou maior que zero.';
  return erros;
}

export function validarCliente(c) {
  const erros = {};
  if (vazio(c.nome)) erros.nome = 'Informe o nome completo.';
  if (!emailValido(c.email)) erros.email = 'Informe um e-mail válido.';
  if (!cpfValido(c.cpf)) erros.cpf = 'Informe um CPF válido.';
  if (!telefoneValido(c.telefone)) erros.telefone = 'Informe um telefone com DDD.';
  if (!cepValido(c.cep)) erros.cep = 'Informe um CEP com 8 dígitos.';
  if (vazio(c.logradouro)) erros.logradouro = 'Informe o logradouro.';
  if (vazio(c.numero)) erros.numero = 'Informe o número.';
  if (vazio(c.cidade)) erros.cidade = 'Informe a cidade.';
  if (!/^[A-Za-z]{2}$/.test(String(c.uf ?? '').trim())) erros.uf = 'Informe a UF com 2 letras.';
  return erros;
}

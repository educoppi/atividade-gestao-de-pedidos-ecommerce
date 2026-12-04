/**
 * API simulada que segue o contrato de referência do enunciado.
 * Os dados ficam no localStorage, então sobrevivem ao recarregar a página.
 */
import { seed } from './seed.js';
import { TRANSICOES } from '../utils/status.js';
import { validarCliente, validarProduto } from '../utils/validators.js';

const CHAVE = 'gp:banco:v1';
const ATRASO_MS = import.meta.env.MODE === 'test' ? 0 : 250;

let memoria = null;

const copia = (v) => JSON.parse(JSON.stringify(v));

function carregar() {
  if (memoria) return memoria;
  try {
    memoria = JSON.parse(localStorage.getItem(CHAVE)) ?? copia(seed);
  } catch {
    memoria = copia(seed);
  }
  return memoria;
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(memoria));
  } catch {
    // sem armazenamento disponível: os dados valem só até recarregar
  }
}

export function reiniciarBanco() {
  memoria = copia(seed);
  salvar();
}

const proximoId = (lista) => lista.reduce((max, item) => Math.max(max, item.id), 0) + 1;
const ok = (data, status = 200) => ({ status, data });
const erro = (status, mensagem) => ({ status, data: { mensagem } });
const naoEncontrado = () => erro(404, 'Registro não encontrado.');

function salvarRegistro(lista, id, body, validar) {
  const erros = validar(body);
  const [primeiro] = Object.values(erros);
  if (primeiro) return erro(422, primeiro);

  if (id === undefined) {
    const novo = { ...body, id: proximoId(lista) };
    lista.push(novo);
    return ok(novo, 201);
  }
  const indice = lista.findIndex((r) => r.id === id);
  if (indice < 0) return naoEncontrado();
  lista[indice] = { ...lista[indice], ...body, id };
  return ok(lista[indice]);
}

function produtos(db, method, id, body) {
  const normalizado = body && {
    ...body,
    preco: Number(body.preco),
    estoque: Number(body.estoque),
  };

  if (method === 'GET') {
    if (id === undefined) return ok(db.produtos);
    const item = db.produtos.find((p) => p.id === id);
    return item ? ok(item) : naoEncontrado();
  }
  if (method === 'POST' && id === undefined)
    return salvarRegistro(db.produtos, undefined, normalizado, validarProduto);
  if (method === 'PUT') return salvarRegistro(db.produtos, id, normalizado, validarProduto);
  if (method === 'DELETE') {
    if (!db.produtos.some((p) => p.id === id)) return naoEncontrado();
    db.produtos = db.produtos.filter((p) => p.id !== id);
    return ok(null, 204);
  }
  return erro(405, 'Método não permitido.');
}

function clientes(db, method, id, body) {
  if (method === 'GET') {
    if (id === undefined) return ok(db.clientes);
    const item = db.clientes.find((c) => c.id === id);
    return item ? ok(item) : naoEncontrado();
  }
  if ((method === 'POST' && id === undefined) || method === 'PUT') {
    const repetido = db.clientes.some((c) => c.cpf === body.cpf && c.id !== id);
    if (repetido) return erro(409, 'Já existe um cliente com este CPF.');
    return salvarRegistro(db.clientes, id, body, validarCliente);
  }
  return erro(405, 'Método não permitido.');
}

function mudarStatus(db, pedido, status) {
  if (!TRANSICOES[pedido.status].includes(status)) return false;
  pedido.status = status;
  pedido.historico.push({ status, data: new Date().toISOString() });
  if (status === 'cancelado') {
    // devolve ao estoque o que estava reservado
    pedido.itens.forEach((item) => {
      const produto = db.produtos.find((p) => p.id === item.produtoId);
      if (produto) produto.estoque += item.quantidade;
    });
  }
  return true;
}

function criarPedido(db, body) {
  const cliente = db.clientes.find((c) => c.id === Number(body?.clienteId));
  if (!cliente) return erro(422, 'Selecione um cliente válido.');
  if (!body.itens?.length) return erro(422, 'O carrinho está vazio.');

  const itens = [];
  for (const { produtoId, quantidade } of body.itens) {
    const produto = db.produtos.find((p) => p.id === produtoId);
    if (!produto) return erro(409, 'Um produto do carrinho não existe mais.');
    if (!Number.isInteger(quantidade) || quantidade < 1) return erro(422, 'Quantidade inválida.');
    if (quantidade > produto.estoque)
      return erro(409, `Estoque insuficiente para ${produto.nome}.`);
    // o preço vem sempre do cadastro, nunca do que o navegador enviou
    itens.push({ produtoId, nome: produto.nome, preco: produto.preco, quantidade });
  }

  itens.forEach((item) => {
    db.produtos.find((p) => p.id === item.produtoId).estoque -= item.quantidade;
  });

  const agora = new Date().toISOString();
  const pedido = {
    id: proximoId(db.pedidos),
    clienteId: cliente.id,
    clienteNome: cliente.nome,
    endereco: body.endereco,
    itens,
    total: itens.reduce((s, i) => s + Math.round(i.preco * 100) * i.quantidade, 0) / 100,
    status: 'pendente',
    formaPagamento: null,
    criadoEm: agora,
    historico: [{ status: 'pendente', data: agora }],
  };
  db.pedidos.push(pedido);
  return ok(pedido, 201);
}

function pedidos(db, method, id, body) {
  if (method === 'GET' && id === undefined) return ok([...db.pedidos].reverse());
  if (method === 'POST' && id === undefined) return criarPedido(db, body);

  const pedido = db.pedidos.find((p) => p.id === id);
  if (!pedido) return naoEncontrado();
  if (method === 'GET') return ok(pedido);
  if (method === 'PATCH') {
    return mudarStatus(db, pedido, body?.status)
      ? ok(pedido)
      : erro(409, 'Mudança de status não permitida.');
  }
  return erro(405, 'Método não permitido.');
}

/**
 * Regras da simulação:
 * Pix aprova na hora, boleto fica pendente e cartão com final 0000 é recusado.
 */
function pagamentos(db, method, body) {
  if (method !== 'POST') return erro(405, 'Método não permitido.');
  const pedido = db.pedidos.find((p) => p.id === body?.pedidoId);
  if (!pedido) return naoEncontrado();
  if (pedido.status !== 'pendente') return erro(409, 'Este pedido não aceita pagamento.');

  const resultados = {
    pix: 'aprovado',
    boleto: 'pendente',
    cartao: body.finalCartao === '0000' ? 'recusado' : 'aprovado',
  };
  const resultado = resultados[body.forma];
  if (!resultado) return erro(422, 'Forma de pagamento inválida.');

  pedido.formaPagamento = body.forma;
  if (resultado === 'aprovado') mudarStatus(db, pedido, 'pago');
  if (resultado === 'recusado') mudarStatus(db, pedido, 'cancelado');
  return ok({ pedidoId: pedido.id, resultado });
}

export async function mockRequest(method, path, body) {
  await new Promise((resolve) => setTimeout(resolve, ATRASO_MS));

  const [, recurso, idTexto] = path.match(/^\/api\/(\w+)(?:\/(\d+))?$/) ?? [];
  const id = idTexto === undefined ? undefined : Number(idTexto);
  const db = carregar();

  const rotas = {
    produtos: () => produtos(db, method, id, body),
    clientes: () => clientes(db, method, id, body),
    pedidos: () => pedidos(db, method, id, body),
    pagamentos: () => pagamentos(db, method, body),
  };
  const resposta = rotas[recurso]?.() ?? naoEncontrado();
  if (method !== 'GET' && resposta.status < 400) salvar();
  return { status: resposta.status, data: resposta.data && copia(resposta.data) };
}

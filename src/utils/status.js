export const STATUS = {
  pendente: { rotulo: 'Pendente', cor: 'amber' },
  pago: { rotulo: 'Pago', cor: 'blue' },
  enviado: { rotulo: 'Enviado', cor: 'indigo' },
  entregue: { rotulo: 'Entregue', cor: 'green' },
  cancelado: { rotulo: 'Cancelado', cor: 'red' },
};

/** Ordem normal de um pedido; "cancelado" é um desvio desse fluxo. */
export const FLUXO = ['pendente', 'pago', 'enviado', 'entregue'];

export const TRANSICOES = {
  pendente: ['pago', 'cancelado'],
  pago: ['enviado', 'cancelado'],
  enviado: ['entregue'],
  entregue: [],
  cancelado: [],
};

export const FORMAS_PAGAMENTO = {
  cartao: 'Cartão',
  pix: 'Pix',
  boleto: 'Boleto',
};

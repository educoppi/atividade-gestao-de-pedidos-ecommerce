import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { StatusTimeline } from '../components/StatusTimeline.jsx';
import { Button, classesBotao } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { AsyncContent } from '../components/ui/Feedback.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Table } from '../components/ui/Table.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { atualizarStatus, buscarPedido } from '../services/pedidos.js';
import { formatarDataHora, formatarMoeda } from '../utils/format.js';
import { FORMAS_PAGAMENTO, STATUS, TRANSICOES } from '../utils/status.js';

const ACOES = {
  pago: 'Marcar como pago',
  enviado: 'Marcar como enviado',
  entregue: 'Marcar como entregue',
};

const COLUNAS = [
  { titulo: 'Produto', render: (i) => i.nome },
  { titulo: 'Quantidade', render: (i) => i.quantidade },
  { titulo: 'Preço', render: (i) => formatarMoeda(i.preco) },
  { titulo: 'Subtotal', render: (i) => formatarMoeda(i.preco * i.quantidade) },
];

export function PedidoDetalhePage() {
  const { id } = useParams();
  const carregar = useCallback(() => buscarPedido(id), [id]);
  const estado = useAsync(carregar);
  const toast = useToast();
  const [confirmando, setConfirmando] = useState(false);

  const mudar = async (status) => {
    setConfirmando(false);
    try {
      await atualizarStatus(id, status);
      toast.sucesso(`Status alterado para ${STATUS[status].rotulo}.`);
      estado.recarregar();
    } catch (erro) {
      toast.erro(erro.message);
    }
  };

  return (
    <>
      <Link to="/pedidos" className={`${classesBotao('secundario')} mb-4`}>
        ← Voltar aos pedidos
      </Link>
      <AsyncContent estado={estado}>
        {(pedido) => {
          const proximos = TRANSICOES[pedido.status] ?? [];
          return (
            <>
              <PageHeader titulo={`Pedido nº ${pedido.id}`}>
                <StatusBadge status={pedido.status} />
              </PageHeader>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="min-w-0 space-y-6 lg:col-span-2">
                  <Card className="space-y-1">
                    <p>
                      <strong>Cliente:</strong> {pedido.clienteNome}
                    </p>
                    <p>
                      <strong>Entrega:</strong> {pedido.endereco}
                    </p>
                    <p>
                      <strong>Pagamento:</strong>{' '}
                      {FORMAS_PAGAMENTO[pedido.formaPagamento] ?? 'Não informado'}
                    </p>
                    <p>
                      <strong>Criado em:</strong> {formatarDataHora(pedido.criadoEm)}
                    </p>
                  </Card>
                  <Table
                    legenda="Itens do pedido"
                    colunas={COLUNAS}
                    linhas={pedido.itens}
                    chaveDaLinha={(i) => i.produtoId}
                  />
                  <p className="text-right text-xl font-bold">
                    Total: {formatarMoeda(pedido.total)}
                  </p>
                </div>

                <Card as="section" aria-label="Acompanhamento" className="h-fit space-y-4">
                  <h2 className="font-semibold">Acompanhamento</h2>
                  <StatusTimeline pedido={pedido} />
                  {proximos.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {proximos.map((status) =>
                        status === 'cancelado' ? (
                          <Button
                            key={status}
                            variante="perigo"
                            onClick={() => setConfirmando(true)}
                          >
                            Cancelar pedido
                          </Button>
                        ) : (
                          <Button key={status} onClick={() => mudar(status)}>
                            {ACOES[status]}
                          </Button>
                        ),
                      )}
                    </div>
                  )}
                </Card>
              </div>

              <ConfirmDialog
                aberto={confirmando}
                titulo="Cancelar pedido?"
                textoConfirmar="Sim, cancelar"
                onCancelar={() => setConfirmando(false)}
                onConfirmar={() => mudar('cancelado')}
              >
                O pedido nº {pedido.id} será cancelado e os itens voltarão ao estoque.
              </ConfirmDialog>
            </>
          );
        }}
      </AsyncContent>
    </>
  );
}

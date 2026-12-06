import { Link, useSearchParams } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { AsyncContent, EmptyState } from '../components/ui/Feedback.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Table } from '../components/ui/Table.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listarPedidos } from '../services/pedidos.js';
import { formatarDataHora, formatarMoeda } from '../utils/format.js';
import { STATUS } from '../utils/status.js';

const COLUNAS = [
  {
    titulo: 'Pedido',
    render: (p) => (
      <Link to={`/pedidos/${p.id}`} className="font-semibold text-indigo-800 underline">
        Ver pedido nº {p.id}
      </Link>
    ),
  },
  { titulo: 'Cliente', render: (p) => p.clienteNome },
  { titulo: 'Data', render: (p) => formatarDataHora(p.criadoEm) },
  { titulo: 'Total', render: (p) => formatarMoeda(p.total) },
  { titulo: 'Status', render: (p) => <StatusBadge status={p.status} /> },
];

export function PedidosPage() {
  const estado = useAsync(listarPedidos);
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';

  return (
    <>
      <PageHeader titulo="Pedidos" />
      <FormField
        label="Filtrar por status"
        as="select"
        value={status}
        onChange={(e) =>
          setParams(e.target.value ? { status: e.target.value } : {}, { replace: true })
        }
        className="mb-4 max-w-xs"
      >
        <option value="">Todos</option>
        {Object.entries(STATUS).map(([valor, { rotulo }]) => (
          <option key={valor} value={valor}>
            {rotulo}
          </option>
        ))}
      </FormField>

      <AsyncContent estado={estado}>
        {(pedidos) => {
          const visiveis = pedidos.filter((p) => !status || p.status === status);
          return visiveis.length === 0 ? (
            <EmptyState titulo="Nenhum pedido encontrado." />
          ) : (
            <Table legenda="Lista de pedidos" colunas={COLUNAS} linhas={visiveis} />
          );
        }}
      </AsyncContent>
    </>
  );
}

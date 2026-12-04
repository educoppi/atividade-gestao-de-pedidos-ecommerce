import { Link } from 'react-router-dom';
import { classesBotao } from '../../components/ui/Button.jsx';
import { AsyncContent, EmptyState } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listarClientes } from '../../services/clientes.js';

const COLUNAS = [
  { titulo: 'Nome', render: (c) => c.nome },
  { titulo: 'E-mail', render: (c) => c.email },
  { titulo: 'Telefone', render: (c) => c.telefone },
  { titulo: 'Cidade', render: (c) => `${c.cidade}/${c.uf}` },
  {
    titulo: 'Ações',
    render: (c) => (
      <Link
        to={`/clientes/${c.id}/editar`}
        className={classesBotao('secundario')}
        aria-label={`Editar ${c.nome}`}
      >
        Editar
      </Link>
    ),
  },
];

export function ClientesPage() {
  const estado = useAsync(listarClientes);

  return (
    <>
      <PageHeader titulo="Clientes">
        <Link to="/clientes/novo" className={classesBotao()}>
          Novo cliente
        </Link>
      </PageHeader>
      <AsyncContent estado={estado}>
        {(clientes) =>
          clientes.length === 0 ? (
            <EmptyState titulo="Nenhum cliente cadastrado." />
          ) : (
            <Table legenda="Clientes cadastrados" colunas={COLUNAS} linhas={clientes} />
          )
        }
      </AsyncContent>
    </>
  );
}

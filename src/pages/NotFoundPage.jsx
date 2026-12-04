import { Link } from 'react-router-dom';
import { classesBotao } from '../components/ui/Button.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';

export function NotFoundPage() {
  return (
    <>
      <PageHeader titulo="Página não encontrada" />
      <p className="mb-4">Erro 404: o endereço informado não existe.</p>
      <Link to="/" className={classesBotao()}>
        Ir para o catálogo
      </Link>
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, classesBotao } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { AsyncContent, EmptyState } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { useCart } from '../../contexts/CartContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { excluirProduto, listarProdutos } from '../../services/produtos.js';
import { formatarMoeda } from '../../utils/format.js';

export function ProdutosAdminPage() {
  const estado = useAsync(listarProdutos);
  const toast = useToast();
  const { remover } = useCart();
  const [alvo, setAlvo] = useState(null);

  const excluir = async () => {
    const produto = alvo;
    setAlvo(null);
    try {
      await excluirProduto(produto.id);
      remover(produto.id);
      toast.sucesso(`${produto.nome} excluído.`);
      estado.recarregar();
    } catch (erro) {
      toast.erro(erro.message);
    }
  };

  const colunas = [
    { titulo: 'Nome', render: (p) => p.nome },
    { titulo: 'Categoria', render: (p) => p.categoria },
    { titulo: 'Preço', render: (p) => formatarMoeda(p.preco) },
    { titulo: 'Estoque', render: (p) => p.estoque },
    {
      titulo: 'Ações',
      render: (p) => (
        <div className="flex gap-2">
          <Link
            to={`/admin/produtos/${p.id}/editar`}
            className={classesBotao('secundario')}
            aria-label={`Editar ${p.nome}`}
          >
            Editar
          </Link>
          <Button variante="perigo" aria-label={`Excluir ${p.nome}`} onClick={() => setAlvo(p)}>
            Excluir
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader titulo="Gestão de produtos">
        <Link to="/admin/produtos/novo" className={classesBotao()}>
          Novo produto
        </Link>
      </PageHeader>
      <AsyncContent estado={estado}>
        {(produtos) =>
          produtos.length === 0 ? (
            <EmptyState titulo="Nenhum produto cadastrado." />
          ) : (
            <Table legenda="Produtos cadastrados" colunas={colunas} linhas={produtos} />
          )
        }
      </AsyncContent>
      <ConfirmDialog
        aberto={alvo !== null}
        titulo="Excluir produto?"
        textoConfirmar="Sim, excluir"
        onCancelar={() => setAlvo(null)}
        onConfirmar={excluir}
      >
        {alvo && `“${alvo.nome}” será removido do catálogo. Essa ação não pode ser desfeita.`}
      </ConfirmDialog>
    </>
  );
}

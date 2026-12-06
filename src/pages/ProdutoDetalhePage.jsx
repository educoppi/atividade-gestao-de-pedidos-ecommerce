import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StockBadge } from '../components/StockBadge.jsx';
import { Button, classesBotao } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { AsyncContent } from '../components/ui/Feedback.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { buscarProduto } from '../services/produtos.js';
import { formatarMoeda } from '../utils/format.js';
import { urlImagem } from '../utils/imagens.js';

function Detalhe({ produto }) {
  const [quantidade, setQuantidade] = useState('1');
  const { adicionar, itens } = useCart();
  const toast = useToast();

  const noCarrinho = itens.find((i) => i.produtoId === produto.id)?.quantidade ?? 0;
  const disponivel = Math.max(produto.estoque - noCarrinho, 0);

  const aoEnviar = (evento) => {
    evento.preventDefault();
    const pedido = Number(quantidade);
    if (!Number.isInteger(pedido) || pedido < 1 || pedido > disponivel) {
      toast.erro(`Escolha uma quantidade entre 1 e ${disponivel}.`);
      return;
    }
    adicionar(produto, pedido);
    toast.sucesso(`${produto.nome} adicionado ao carrinho.`);
  };

  return (
    <>
      <PageHeader titulo={produto.nome} />
      <Card className="grid gap-6 md:grid-cols-2">
        <img
          src={urlImagem(produto.imagem)}
          alt={`Ilustração: ${produto.nome}`}
          width="400"
          height="300"
          className="aspect-4/3 w-full rounded-lg object-cover"
        />
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-600 uppercase">{produto.categoria}</p>
          <p className="text-3xl font-bold">{formatarMoeda(produto.preco)}</p>
          <StockBadge estoque={produto.estoque} />
          <p>{produto.descricao}</p>

          {disponivel > 0 ? (
            <form onSubmit={aoEnviar} noValidate className="flex flex-wrap items-end gap-3">
              <FormField
                label="Quantidade"
                type="number"
                min="1"
                max={disponivel}
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                className="w-28"
              />
              <Button type="submit">Adicionar ao carrinho</Button>
            </form>
          ) : (
            <p className="text-sm text-slate-700">
              Não há mais unidades disponíveis para adicionar.
            </p>
          )}

          {noCarrinho > 0 && (
            <p className="text-sm">
              Você já tem {noCarrinho} no{' '}
              <Link to="/carrinho" className="underline">
                carrinho
              </Link>
              .
            </p>
          )}
        </div>
      </Card>
    </>
  );
}

export function ProdutoDetalhePage() {
  const { id } = useParams();
  const carregar = useCallback(() => buscarProduto(id), [id]);
  const estado = useAsync(carregar);

  return (
    <>
      <Link to="/" className={`${classesBotao('secundario')} mb-4`}>
        ← Voltar ao catálogo
      </Link>
      <AsyncContent estado={estado}>
        {(produto) => <Detalhe key={produto.id} produto={produto} />}
      </AsyncContent>
    </>
  );
}

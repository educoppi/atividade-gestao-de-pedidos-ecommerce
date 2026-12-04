import { Link } from 'react-router-dom';
import { Button, classesBotao } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/Feedback.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { subtotalItem } from '../utils/cart.js';
import { formatarMoeda } from '../utils/format.js';
import { urlImagem } from '../utils/imagens.js';

function ItemDoCarrinho({ item }) {
  const { alterarQuantidade, remover } = useCart();
  const toast = useToast();

  return (
    <Card as="li" className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <img
        src={urlImagem(item.imagem)}
        alt={`Ilustração: ${item.nome}`}
        width="96"
        height="72"
        className="w-24 rounded-md"
      />
      <div className="flex-1">
        <h2 className="font-semibold">{item.nome}</h2>
        <p className="text-sm text-slate-600">{formatarMoeda(item.preco)} cada</p>
      </div>
      <div
        role="group"
        aria-label={`Quantidade de ${item.nome}`}
        className="flex items-center gap-2"
      >
        <Button
          variante="secundario"
          aria-label={`Diminuir quantidade de ${item.nome}`}
          disabled={item.quantidade <= 1}
          onClick={() => alterarQuantidade(item.produtoId, item.quantidade - 1)}
        >
          −
        </Button>
        <output className="w-8 text-center font-semibold">{item.quantidade}</output>
        <Button
          variante="secundario"
          aria-label={`Aumentar quantidade de ${item.nome}`}
          disabled={item.quantidade >= item.estoque}
          onClick={() => alterarQuantidade(item.produtoId, item.quantidade + 1)}
        >
          +
        </Button>
      </div>
      <p className="font-bold sm:w-28 sm:text-right">{formatarMoeda(subtotalItem(item))}</p>
      <Button
        variante="secundario"
        aria-label={`Remover ${item.nome}`}
        onClick={() => {
          remover(item.produtoId);
          toast.sucesso(`${item.nome} removido do carrinho.`);
        }}
      >
        Remover
      </Button>
    </Card>
  );
}

export function CarrinhoPage() {
  const { itens, total } = useCart();

  return (
    <>
      <PageHeader titulo="Carrinho" />
      {itens.length === 0 ? (
        <EmptyState titulo="Seu carrinho está vazio.">
          <Link to="/" className={classesBotao()}>
            Ver produtos
          </Link>
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-3">
            {itens.map((item) => (
              <ItemDoCarrinho key={item.produtoId} item={item} />
            ))}
          </ul>
          <Card className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xl">
              Total: <strong data-testid="total">{formatarMoeda(total)}</strong>
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/" className={classesBotao('secundario')}>
                Continuar comprando
              </Link>
              <Link to="/checkout" className={classesBotao()}>
                Finalizar compra
              </Link>
            </div>
          </Card>
        </>
      )}
    </>
  );
}

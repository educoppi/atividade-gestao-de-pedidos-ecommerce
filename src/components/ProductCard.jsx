import { Link } from 'react-router-dom';
import { Button } from './ui/Button.jsx';
import { Card } from './ui/Card.jsx';
import { StockBadge } from './StockBadge.jsx';
import { formatarMoeda } from '../utils/format.js';
import { urlImagem } from '../utils/imagens.js';

export function ProductCard({ produto, onAdicionar }) {
  return (
    <Card as="article" className="flex h-full flex-col gap-2">
      <img
        src={urlImagem(produto.imagem)}
        alt={`Ilustração: ${produto.nome}`}
        width="200"
        height="150"
        className="aspect-4/3 w-full rounded-lg object-cover"
      />
      <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
        {produto.categoria}
      </p>
      <h2 className="font-semibold">
        <Link to={`/produtos/${produto.id}`} className="text-indigo-800 hover:underline">
          {produto.nome}
        </Link>
      </h2>
      <p className="text-xl font-bold">{formatarMoeda(produto.preco)}</p>
      <StockBadge estoque={produto.estoque} />
      <Button
        className="mt-auto"
        disabled={produto.estoque <= 0}
        onClick={() => onAdicionar(produto)}
      >
        {/* o nome do produto fica só para leitores de tela; o texto visível continua contido no nome acessível (WCAG 2.5.3) */}
        Adicionar ao carrinho<span className="sr-only"> ({produto.nome})</span>
      </Button>
    </Card>
  );
}

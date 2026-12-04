import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { AsyncContent, EmptyState } from '../components/ui/Feedback.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listarProdutos } from '../services/produtos.js';
import { filtrarProdutos } from '../utils/filtros.js';

const lerFiltros = (params) => ({
  busca: params.get('busca') ?? '',
  categoria: params.get('categoria') ?? '',
  precoMin: params.get('precoMin') ?? '',
  precoMax: params.get('precoMax') ?? '',
});

export function CatalogoPage() {
  const estado = useAsync(listarProdutos);
  const { adicionar } = useCart();
  const toast = useToast();
  // os filtros também ficam na URL: voltar do detalhe mantém a busca
  const [params, setParams] = useSearchParams();
  const consulta = params.toString();
  // o valor do campo vem de um estado local para o cursor não pular enquanto se digita
  const [filtros, setFiltros] = useState(() => lerFiltros(params));

  useEffect(() => {
    setFiltros(lerFiltros(new URLSearchParams(consulta)));
  }, [consulta]);

  const aplicar = (novos) => {
    setFiltros(novos);
    setParams(Object.fromEntries(Object.entries(novos).filter(([, valor]) => valor)), {
      replace: true,
    });
  };

  const filtro = (nome) => ({
    name: nome,
    value: filtros[nome],
    onChange: (evento) => aplicar({ ...filtros, [nome]: evento.target.value }),
  });

  const aoAdicionar = (produto) => {
    adicionar(produto, 1);
    toast.sucesso(`${produto.nome} adicionado ao carrinho.`);
  };

  return (
    <>
      <PageHeader titulo="Catálogo de produtos" />
      <AsyncContent estado={estado}>
        {(produtos) => {
          const categorias = [...new Set(produtos.map((p) => p.categoria))].sort();
          const visiveis = filtrarProdutos(produtos, filtros);

          return (
            <>
              <Card as="section" aria-label="Filtros" className="mb-6">
                <form
                  role="search"
                  onSubmit={(evento) => evento.preventDefault()}
                  className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <FormField label="Buscar por nome" type="search" {...filtro('busca')} />
                  <FormField label="Categoria" as="select" {...filtro('categoria')}>
                    <option value="">Todas</option>
                    {categorias.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </FormField>
                  <FormField
                    label="Preço mínimo (R$)"
                    type="number"
                    min="0"
                    {...filtro('precoMin')}
                  />
                  <FormField
                    label="Preço máximo (R$)"
                    type="number"
                    min="0"
                    {...filtro('precoMax')}
                  />
                </form>
              </Card>

              <p role="status" className="mb-3 text-sm text-slate-700">
                {visiveis.length} produto(s) encontrado(s)
              </p>

              {visiveis.length === 0 ? (
                <EmptyState titulo="Nenhum produto corresponde aos filtros.">
                  <Button
                    variante="secundario"
                    onClick={() => aplicar(lerFiltros(new URLSearchParams()))}
                  >
                    Limpar filtros
                  </Button>
                </EmptyState>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {visiveis.map((produto) => (
                    <li key={produto.id}>
                      <ProductCard produto={produto} onAdicionar={aoAdicionar} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </AsyncContent>
    </>
  );
}

import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, classesBotao } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { AsyncContent } from '../../components/ui/Feedback.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useForm } from '../../hooks/useForm.js';
import { atualizarProduto, buscarProduto, criarProduto } from '../../services/produtos.js';
import { IMAGENS_DISPONIVEIS } from '../../utils/imagens.js';
import { validarProduto } from '../../utils/validators.js';

const NOVO = {
  nome: '',
  categoria: '',
  preco: '',
  estoque: '',
  descricao: '',
  imagem: IMAGENS_DISPONIVEIS[0],
};

function Formulario({ id, inicial }) {
  const { campo, aoEnviar } = useForm(inicial, validarProduto);
  const [salvando, setSalvando] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const salvar = async (valores) => {
    setSalvando(true);
    const produto = { ...valores, preco: Number(valores.preco), estoque: Number(valores.estoque) };
    try {
      if (id) await atualizarProduto(id, produto);
      else await criarProduto(produto);
      toast.sucesso('Produto salvo.');
      navigate('/admin/produtos');
    } catch (erro) {
      toast.erro(erro.message);
      setSalvando(false);
    }
  };

  return (
    <Card>
      <form onSubmit={aoEnviar(salvar)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nome" {...campo('nome')} />
        <FormField label="Categoria" {...campo('categoria')} />
        <FormField label="Preço (R$)" type="number" min="0" step="0.01" {...campo('preco')} />
        <FormField label="Estoque" type="number" min="0" step="1" {...campo('estoque')} />
        <FormField label="Ilustração" as="select" {...campo('imagem')}>
          {IMAGENS_DISPONIVEIS.map((caminho) => (
            <option key={caminho} value={caminho}>
              {caminho.replace('produtos/', '').replace('.svg', '')}
            </option>
          ))}
        </FormField>
        <FormField
          label="Descrição"
          as="textarea"
          rows="4"
          className="sm:col-span-2"
          {...campo('descricao')}
        />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </Button>
          <Link to="/admin/produtos" className={classesBotao('secundario')}>
            Cancelar
          </Link>
        </div>
      </form>
    </Card>
  );
}

export function ProdutoFormPage() {
  const { id } = useParams();
  const carregar = useCallback(() => (id ? buscarProduto(id) : Promise.resolve(NOVO)), [id]);
  const estado = useAsync(carregar);

  return (
    <>
      <PageHeader titulo={id ? 'Editar produto' : 'Novo produto'} />
      <AsyncContent estado={estado}>
        {(produto) => <Formulario key={id ?? 'novo'} id={id} inicial={produto} />}
      </AsyncContent>
    </>
  );
}

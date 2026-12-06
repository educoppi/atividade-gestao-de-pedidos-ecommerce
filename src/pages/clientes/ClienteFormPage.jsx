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
import { atualizarCliente, buscarCliente, criarCliente } from '../../services/clientes.js';
import { mascaraCEP, mascaraCPF, mascaraTelefone } from '../../utils/masks.js';
import { validarCliente } from '../../utils/validators.js';

const NOVO = {
  nome: '',
  email: '',
  cpf: '',
  telefone: '',
  cep: '',
  logradouro: '',
  numero: '',
  cidade: '',
  uf: '',
};

const MASCARAS = {
  cpf: mascaraCPF,
  cep: mascaraCEP,
  telefone: mascaraTelefone,
  uf: (v) =>
    v
      .replace(/[^a-z]/gi, '')
      .slice(0, 2)
      .toUpperCase(),
};

function Formulario({ id, inicial }) {
  const { campo, aoEnviar } = useForm(inicial, validarCliente, MASCARAS);
  const [salvando, setSalvando] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const salvar = async (valores) => {
    setSalvando(true);
    try {
      if (id) await atualizarCliente(id, valores);
      else await criarCliente(valores);
      toast.sucesso('Cliente salvo.');
      navigate('/clientes');
    } catch (erro) {
      toast.erro(erro.message);
      setSalvando(false);
    }
  };

  return (
    <Card>
      <form onSubmit={aoEnviar(salvar)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nome completo" autoComplete="name" {...campo('nome')} />
        <FormField label="E-mail" type="email" autoComplete="email" {...campo('email')} />
        <FormField label="CPF" inputMode="numeric" {...campo('cpf')} />
        <FormField label="Telefone com DDD" type="tel" autoComplete="tel" {...campo('telefone')} />
        <FormField label="CEP" inputMode="numeric" autoComplete="postal-code" {...campo('cep')} />
        <FormField label="Logradouro" {...campo('logradouro')} />
        <FormField label="Número" {...campo('numero')} />
        <FormField label="Cidade" {...campo('cidade')} />
        <FormField label="UF" {...campo('uf')} />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </Button>
          <Link to="/clientes" className={classesBotao('secundario')}>
            Cancelar
          </Link>
        </div>
      </form>
    </Card>
  );
}

export function ClienteFormPage() {
  const { id } = useParams();
  const carregar = useCallback(() => (id ? buscarCliente(id) : Promise.resolve(NOVO)), [id]);
  const estado = useAsync(carregar);

  return (
    <>
      <PageHeader titulo={id ? 'Editar cliente' : 'Novo cliente'} />
      <AsyncContent estado={estado}>
        {(cliente) => <Formulario key={id ?? 'novo'} id={id} inicial={cliente} />}
      </AsyncContent>
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, classesBotao } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { AsyncContent, EmptyState } from '../components/ui/Feedback.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useForm } from '../hooks/useForm.js';
import { listarClientes } from '../services/clientes.js';
import { criarPedido, pagarPedido } from '../services/pedidos.js';
import { subtotalItem } from '../utils/cart.js';
import { formatarMoeda } from '../utils/format.js';
import { mascaraCartao, somenteDigitos } from '../utils/masks.js';
import { FORMAS_PAGAMENTO } from '../utils/status.js';

const enderecoCadastrado = (c) =>
  `${c.logradouro}, ${c.numero} — ${c.cidade}/${c.uf} — CEP ${c.cep}`;

const RESULTADOS = {
  aprovado: {
    titulo: 'Pagamento aprovado',
    texto: 'Seu pedido foi pago e já pode ser enviado.',
    classe: 'border-green-700 bg-green-50 text-green-900',
  },
  pendente: {
    titulo: 'Pagamento pendente',
    texto: 'O pedido ficará pendente até a confirmação do pagamento.',
    classe: 'border-amber-700 bg-amber-50 text-amber-900',
  },
  recusado: {
    titulo: 'Pagamento recusado',
    texto: 'O pedido foi cancelado. Seus itens continuam no carrinho para uma nova tentativa.',
    classe: 'border-red-700 bg-red-50 text-red-900',
  },
};

function validarCheckout(v) {
  const erros = {};
  if (!v.clienteId) erros.clienteId = 'Selecione o cliente.';
  if (v.tipoEndereco === 'outro' && !v.outroEndereco.trim())
    erros.outroEndereco = 'Informe o endereço de entrega.';
  if (v.forma === 'cartao' && somenteDigitos(v.numeroCartao).length !== 16)
    erros.numeroCartao = 'Informe os 16 dígitos do cartão fictício.';
  return erros;
}

function FormularioCheckout({ clientes, enviando, onConfirmar }) {
  const { itens, total } = useCart();
  const { valores, campo, aoEnviar } = useForm(
    {
      clienteId: '',
      tipoEndereco: 'cadastrado',
      outroEndereco: '',
      forma: 'pix',
      numeroCartao: '',
    },
    validarCheckout,
    { numeroCartao: mascaraCartao },
  );

  const cliente = clientes.find((c) => String(c.id) === valores.clienteId);

  const opcao = (nome, valor, texto) => (
    <label key={valor} className="flex min-h-10 items-center gap-2">
      <input
        type="radio"
        name={nome}
        value={valor}
        checked={valores[nome] === valor}
        onChange={campo(nome).onChange}
        className="size-4 accent-indigo-700"
      />
      <span>{texto}</span>
    </label>
  );

  const enviar = (v) =>
    onConfirmar({
      clienteId: Number(v.clienteId),
      endereco: v.tipoEndereco === 'outro' ? v.outroEndereco.trim() : enderecoCadastrado(cliente),
      forma: v.forma,
      // somente o final do cartão sai do navegador
      finalCartao: v.forma === 'cartao' ? somenteDigitos(v.numeroCartao).slice(-4) : undefined,
    });

  return (
    <form onSubmit={aoEnviar(enviar)} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card className="space-y-3">
          <FormField label="Cliente" as="select" {...campo('clienteId')}>
            <option value="">Selecione…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </FormField>
          <Link to="/clientes/novo" className="text-sm text-indigo-800 underline">
            Cadastrar novo cliente
          </Link>
        </Card>

        <Card>
          <fieldset>
            <legend className="font-semibold">Endereço de entrega</legend>
            {opcao('tipoEndereco', 'cadastrado', 'Endereço cadastrado do cliente')}
            {valores.tipoEndereco === 'cadastrado' && cliente && (
              <p className="ml-6 text-sm text-slate-700">{enderecoCadastrado(cliente)}</p>
            )}
            {opcao('tipoEndereco', 'outro', 'Outro endereço')}
          </fieldset>
          {valores.tipoEndereco === 'outro' && (
            <FormField
              label="Endereço de entrega completo"
              className="mt-2"
              {...campo('outroEndereco')}
            />
          )}
        </Card>

        <Card>
          <fieldset>
            <legend className="font-semibold">Forma de pagamento</legend>
            {Object.entries(FORMAS_PAGAMENTO).map(([valor, texto]) => opcao('forma', valor, texto))}
          </fieldset>
          {valores.forma === 'cartao' && (
            <FormField
              label="Número do cartão (fictício)"
              inputMode="numeric"
              autoComplete="off"
              hint="Não use um cartão real. 4111 1111 1111 1111 aprova; final 0000 recusa."
              className="mt-2"
              {...campo('numeroCartao')}
            />
          )}
        </Card>
      </div>

      <Card as="aside" aria-label="Resumo do pedido" className="h-fit space-y-3">
        <h2 className="font-semibold">Resumo</h2>
        <ul className="space-y-1 text-sm">
          {itens.map((i) => (
            <li key={i.produtoId} className="flex justify-between gap-3">
              <span>
                {i.quantidade}× {i.nome}
              </span>
              <span>{formatarMoeda(subtotalItem(i))}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold">
          <span>Total</span>
          <span>{formatarMoeda(total)}</span>
        </p>
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando ? 'Processando…' : 'Confirmar pedido'}
        </Button>
      </Card>
    </form>
  );
}

export function CheckoutPage() {
  const estado = useAsync(listarClientes);
  const { itens, limpar } = useCart();
  const toast = useToast();
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const confirmar = async ({ clienteId, endereco, forma, finalCartao }) => {
    setEnviando(true);
    let pedido;
    try {
      pedido = await criarPedido({
        clienteId,
        endereco,
        itens: itens.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })),
      });
      const pagamento = await pagarPedido({ pedidoId: pedido.id, forma, finalCartao });
      if (pagamento.resultado !== 'recusado') limpar();
      setResultado({ pedidoId: pedido.id, resultado: pagamento.resultado });
    } catch (erro) {
      toast.erro(erro.message);
      // o pedido existe, mas o pagamento falhou: evita criar um segundo pedido
      if (pedido) {
        limpar();
        setResultado({ pedidoId: pedido.id, resultado: 'pendente' });
      }
    } finally {
      setEnviando(false);
    }
  };

  if (resultado) {
    const info = RESULTADOS[resultado.resultado] ?? RESULTADOS.pendente;
    return (
      <>
        <PageHeader titulo="Resultado do pagamento" />
        <div role="status" className={`rounded-lg border-l-8 p-6 ${info.classe}`}>
          <h2 className="text-xl font-bold">{info.titulo}</h2>
          <p className="mt-2">{info.texto}</p>
          <p className="mt-1">Pedido nº {resultado.pedidoId}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/pedidos/${resultado.pedidoId}`} className={classesBotao()}>
            Acompanhar pedido
          </Link>
          {resultado.resultado === 'recusado' && (
            <Button variante="secundario" onClick={() => setResultado(null)}>
              Tentar novamente
            </Button>
          )}
          <Link to="/" className={classesBotao('secundario')}>
            Voltar ao catálogo
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader titulo="Finalizar compra" />
      {itens.length === 0 ? (
        <EmptyState titulo="Não há itens para finalizar.">
          <Link to="/" className={classesBotao()}>
            Ver produtos
          </Link>
        </EmptyState>
      ) : (
        <AsyncContent estado={estado}>
          {(clientes) => (
            <FormularioCheckout clientes={clientes} enviando={enviando} onConfirmar={confirmar} />
          )}
        </AsyncContent>
      )}
    </>
  );
}

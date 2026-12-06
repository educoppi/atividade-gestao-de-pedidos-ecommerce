import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard } from './ProductCard.jsx';
import { ConfirmDialog } from './ui/ConfirmDialog.jsx';
import { FormField } from './ui/FormField.jsx';

const produto = { id: 2, nome: 'Mouse', categoria: 'Periféricos', preco: 89.9, estoque: 10 };

const renderizarCartao = (props) =>
  render(
    <MemoryRouter>
      <ProductCard produto={produto} onAdicionar={() => {}} {...props} />
    </MemoryRouter>,
  );

describe('ProductCard', () => {
  it('tem texto alternativo e avisa ao adicionar', async () => {
    const onAdicionar = vi.fn();
    renderizarCartao({ onAdicionar });

    expect(screen.getByRole('img', { name: 'Ilustração: Mouse' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar ao carrinho (Mouse)' }));
    expect(onAdicionar).toHaveBeenCalledWith(produto);
  });

  it('desabilita o botão quando está esgotado', () => {
    renderizarCartao({ produto: { ...produto, estoque: 0 } });
    expect(screen.getByRole('button', { name: 'Adicionar ao carrinho (Mouse)' })).toBeDisabled();
    expect(screen.getByText('Esgotado')).toBeInTheDocument();
  });
});

describe('FormField', () => {
  it('liga rótulo e mensagem de erro ao campo', () => {
    render(<FormField label="E-mail" error="E-mail inválido." value="" onChange={() => {}} />);
    const campo = screen.getByLabelText('E-mail');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('E-mail inválido.');
  });
});

describe('ConfirmDialog', () => {
  it('só confirma quando o usuário escolhe confirmar', async () => {
    const onConfirmar = vi.fn();
    const onCancelar = vi.fn();
    render(
      <ConfirmDialog aberto titulo="Excluir?" onConfirmar={onConfirmar} onCancelar={onCancelar}>
        Tem certeza?
      </ConfirmDialog>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(onCancelar).toHaveBeenCalledOnce();
    expect(onConfirmar).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirmar).toHaveBeenCalledOnce();
  });
});

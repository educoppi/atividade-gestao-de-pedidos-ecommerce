import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';

const abrir = (rota) =>
  render(
    <MemoryRouter initialEntries={[rota]}>
      <App />
    </MemoryRouter>,
  );

describe('App', () => {
  it('adiciona ao carrinho e recalcula o total', async () => {
    const usuario = userEvent.setup();
    abrir('/');

    await usuario.click(
      await screen.findByRole('button', { name: 'Adicionar ao carrinho (Mouse sem Fio)' }),
    );
    await usuario.click(screen.getByRole('link', { name: /^carrinho/i }));

    expect(screen.getByTestId('total')).toHaveTextContent('89,90');
    await usuario.click(
      screen.getByRole('button', { name: 'Aumentar quantidade de Mouse sem Fio' }),
    );
    expect(screen.getByTestId('total')).toHaveTextContent('179,80');
  });

  it('mostra a página 404 para rotas desconhecidas', () => {
    abrir('/nao-existe');
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
  });
});

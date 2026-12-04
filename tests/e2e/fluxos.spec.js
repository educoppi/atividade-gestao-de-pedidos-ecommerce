import { expect, test } from '@playwright/test';

async function adicionarMouse(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Adicionar ao carrinho (Mouse sem Fio)' }).click();
}

async function irParaCheckout(page) {
  await page.getByRole('link', { name: /^Carrinho/ }).click();
  await page.getByRole('link', { name: 'Finalizar compra' }).click();
  await page.getByLabel('Cliente', { exact: true }).selectOption({ label: 'Maria Exemplo' });
}

test('compra com Pix é aprovada e aparece como paga', async ({ page }) => {
  await adicionarMouse(page);
  await irParaCheckout(page);
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();

  await expect(page.getByRole('heading', { name: 'Pagamento aprovado' })).toBeVisible();
  await page.getByRole('link', { name: 'Acompanhar pedido' }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText('Pago');

  await page.getByRole('button', { name: 'Marcar como enviado' }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText('Enviado');
});

test('cartão com final 0000 é recusado e o carrinho é mantido', async ({ page }) => {
  await adicionarMouse(page);
  await irParaCheckout(page);
  await page.getByLabel('Cartão', { exact: true }).check();
  await page.getByLabel('Número do cartão (fictício)').fill('4111111111110000');
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();

  await expect(page.getByRole('heading', { name: 'Pagamento recusado' })).toBeVisible();
  await page.getByRole('link', { name: /^Carrinho/ }).click();
  await expect(page.getByTestId('total')).toContainText('89,90');
});

test('boleto fica pendente e o pedido pode ser cancelado com confirmação', async ({ page }) => {
  await adicionarMouse(page);
  await irParaCheckout(page);
  await page.getByLabel('Boleto').check();
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await expect(page.getByRole('heading', { name: 'Pagamento pendente' })).toBeVisible();

  await page.getByRole('link', { name: 'Acompanhar pedido' }).click();
  await page.getByRole('button', { name: 'Cancelar pedido' }).click();
  await page.getByRole('button', { name: 'Sim, cancelar' }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText('Cancelado');

  await page.getByRole('link', { name: 'Pedidos', exact: true }).click();
  await page.getByLabel('Filtrar por status').selectOption('pago');
  await expect(page.getByText('Nenhum pedido encontrado.')).toBeVisible();
});

test('carrinho continua após recarregar a página', async ({ page }) => {
  await adicionarMouse(page);
  await page.goto('/carrinho');
  await page.reload();
  await expect(page.getByTestId('total')).toContainText('89,90');
});

test('catálogo filtra por nome, categoria e preço', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Buscar por nome').fill('monitor');
  await expect(page.getByText('1 produto(s) encontrado(s)')).toBeVisible();

  await page.getByLabel('Buscar por nome').fill('');
  await page.getByLabel('Categoria').selectOption('Áudio');
  await expect(page.getByText('2 produto(s) encontrado(s)')).toBeVisible();

  await page.getByLabel('Preço máximo (R$)').fill('150');
  await expect(page.getByText('1 produto(s) encontrado(s)')).toBeVisible();
});

test('administra um produto: cria, edita e exclui', async ({ page }) => {
  await page.goto('/admin/produtos/novo');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByText('Informe o nome do produto.')).toBeVisible();
  await expect(page.getByLabel('Nome')).toBeFocused();

  await page.getByLabel('Nome').fill('Produto Teste');
  await page.getByLabel('Categoria').fill('Testes');
  await page.getByLabel('Preço (R$)').fill('10.5');
  await page.getByLabel('Estoque').fill('2');
  await page.getByLabel('Descrição').fill('Criado pelo teste.');
  await page.getByRole('button', { name: 'Salvar' }).click();

  await page.getByRole('link', { name: 'Editar Produto Teste' }).click();
  await page.getByLabel('Nome').fill('Produto Editado');
  await page.getByRole('button', { name: 'Salvar' }).click();

  await page.getByRole('button', { name: 'Excluir Produto Editado' }).click();
  await page.getByRole('button', { name: 'Sim, excluir' }).click();
  await expect(page.getByRole('cell', { name: 'Produto Editado' })).toHaveCount(0);
});

test('valida e cadastra um cliente', async ({ page }) => {
  await page.goto('/clientes/novo');
  await page.getByLabel('CPF').fill('11111111111');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByText('Informe um CPF válido.')).toBeVisible();

  await page.getByLabel('Nome completo').fill('Ana Modelo');
  await page.getByLabel('E-mail').fill('ana@example.com');
  await page.getByLabel('CPF').fill('12345678909');
  await page.getByLabel('Telefone com DDD').fill('16988887777');
  await page.getByLabel('CEP').fill('13560000');
  await page.getByLabel('Logradouro').fill('Rua B');
  await page.getByLabel('Número').fill('10');
  await page.getByLabel('Cidade').fill('São Carlos');
  await page.getByLabel('UF').fill('sp');
  await page.getByRole('button', { name: 'Salvar' }).click();

  await expect(page.getByRole('cell', { name: 'Ana Modelo', exact: true })).toBeVisible();
});

test('mostra 404 e permite navegar pelo menu no celular', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/rota-inexistente');
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Clientes' }).click();
  await expect(page.getByRole('heading', { name: 'Clientes' })).toBeVisible();
});

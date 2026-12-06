import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Auditoria automatizada com axe-core (regras WCAG 2.1 A/AA e boas práticas).
// Roda no CI junto com os demais fluxos ponta a ponta.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

const TELAS = [
  ['Catálogo', '/'],
  ['Detalhe do produto', '/produtos/1'],
  ['Carrinho', '/carrinho'],
  ['Checkout', '/checkout'],
  ['Pedidos', '/pedidos'],
  ['Clientes', '/clientes'],
  ['Cadastro de cliente', '/clientes/novo'],
  ['Gestão de produtos', '/admin/produtos'],
  ['Cadastro de produto', '/admin/produtos/novo'],
  ['Página 404', '/rota-inexistente'],
];

async function auditar(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`);
}

for (const largura of [375, 1280]) {
  test.describe(`acessibilidade em ${largura} px`, () => {
    test.use({ viewport: { width: largura, height: 800 } });

    for (const [nome, rota] of TELAS) {
      test(`${nome} não tem violações do axe`, async ({ page }) => {
        await page.goto('/');
        // um item no carrinho para o carrinho e o checkout mostrarem o conteúdo real
        await page.getByRole('button', { name: 'Adicionar ao carrinho (Mouse sem Fio)' }).click();
        await page.goto(rota);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        expect(await auditar(page)).toEqual([]);
      });
    }

    test('Detalhe do pedido não tem violações do axe', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Adicionar ao carrinho (Mouse sem Fio)' }).click();
      await page.goto('/carrinho');
      await page.getByRole('link', { name: 'Finalizar compra' }).click();
      await page.getByLabel('Cliente', { exact: true }).selectOption({ label: 'Maria Exemplo' });
      await page.getByRole('button', { name: 'Confirmar pedido' }).click();
      await page.getByRole('link', { name: 'Acompanhar pedido' }).click();
      await expect(page.locator('[aria-current="step"]')).toBeVisible();
      expect(await auditar(page)).toEqual([]);
    });
  });
}

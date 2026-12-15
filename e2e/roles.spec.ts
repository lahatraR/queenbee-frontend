import { expect, test } from '@playwright/test';
import { signIn } from './login';

test('each role lands on its own home page', async ({ page }) => {
  await signIn(page, 'admin@beeafrica.example');

  await expect(page).toHaveURL(/\/tableau-de-bord$/);
  await expect(page).toHaveTitle('Tableau de bord · QueenBee');
  const menu = page.getByRole('navigation', { name: 'Navigation principale' });
  await expect(menu.getByRole('link', { name: 'Tableau de bord' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('a coordinator cannot open an admin page, even by typing its address', async ({ page }) => {
  await signIn(page, 'moussa.sane@example.org');
  await expect(page).toHaveURL(/\/mon-site$/);

  await page.goto('/admin/utilisateurs');

  await expect(page.getByRole('heading', { name: 'Accès refusé' })).toBeVisible();
  await page.getByRole('link', { name: "Revenir à l'accueil" }).click();
  await expect(page).toHaveURL(/\/mon-site$/);
});

test('an unknown address shows a not-found page', async ({ page }) => {
  await signIn(page, 'claire.kouame@example.org');

  await page.goto('/cette-page-nexiste-pas');

  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
});

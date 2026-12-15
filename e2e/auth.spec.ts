import { expect, test } from '@playwright/test';
import { PASSWORD, signIn } from './login';

test('a coordinator signs in with MFA, survives a reload and signs out', async ({ page }) => {
  await page.goto('/ruches');
  await expect(page).toHaveURL(/\/connexion\?returnUrl=%2Fruches/);

  await signIn(page, 'moussa.sane@example.org');

  // Back on the page asked for at first, with the coordinator menu.
  await expect(page).toHaveURL(/\/ruches$/);
  const menu = page.getByRole('navigation', { name: 'Navigation principale' });
  await expect(menu.getByRole('link')).toHaveText([
    'Mon site',
    'Ruches',
    'Visites',
    'Récoltes à valider',
    'Alertes',
  ]);

  // The access token lives in memory only: the HttpOnly cookie restores the session.
  await page.reload();
  await expect(menu.getByRole('link', { name: 'Mon site' })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage) + document.cookie)).not.toMatch(
    /token/i,
  );

  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/\/connexion/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/connexion/);
});

test('a wrong password is refused, and a beekeeper is sent to the mobile app', async ({ page }) => {
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill('awa.diatta@example.org');
  await page.getByLabel('Mot de passe', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('alert')).toContainText('E-mail ou mot de passe incorrect');

  // The right password resets the failure counter, so runs never lock the account.
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('alert')).toContainText("Utilisez l'application mobile QueenBee");
  await expect(page).toHaveURL(/\/connexion/);
});

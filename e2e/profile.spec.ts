import { expect, test } from '@playwright/test';
import { signIn } from './login';

test('a coordinator opens the profile from the sidebar and sees the account', async ({ page }) => {
  await signIn(page, 'moussa.sane@example.org');

  await page.getByRole('link', { name: /Mon profil/ }).click();

  await expect(page).toHaveURL(/\/profil$/);
  await expect(page).toHaveTitle('Mon profil · QueenBee');
  await expect(page.getByText('moussa.sane@example.org')).toBeVisible();
  const sites = page.getByRole('region', { name: 'Site de rattachement' });
  await expect(sites.getByText('Rucher de Casamance')).toBeVisible();
  await expect(sites.getByText('Rucher de Man')).toHaveCount(0);
  const history = page.getByRole('region', { name: "Historique d'activité" });
  await expect(history.getByRole('cell', { name: 'Connexion' }).first()).toBeVisible();
});

test('a manager edits the phone number, then puts it back', async ({ page }) => {
  await signIn(page, 'claire.kouame@example.org');
  await page.goto('/profil');
  const phone = page.getByLabel('Téléphone');
  const original = await phone.inputValue();

  await phone.fill('+225 07 11 22 33 44');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Vos informations ont été enregistrées.')).toBeVisible();

  // The change survives a reload, and shows up in the history.
  await page.reload();
  await expect(page.getByLabel('Téléphone')).toHaveValue('+225 07 11 22 33 44');
  const history = page.getByRole('region', { name: "Historique d'activité" });
  await expect(history.getByRole('cell', { name: 'Modification du profil' }).first()).toBeVisible();

  await page.getByLabel('Téléphone').fill(original);
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Vos informations ont été enregistrées.')).toBeVisible();
});

test('a wrong current password is refused without signing out', async ({ page }) => {
  await signIn(page, 'admin@beeafrica.example');
  await page.goto('/profil');

  await page.getByLabel('Mot de passe actuel').fill('pas-le-bon-mot-de-passe');
  await page.getByLabel('Nouveau mot de passe', { exact: true }).fill('Nouveau2026!');
  await page.getByLabel('Confirmer le nouveau mot de passe').fill('Nouveau2026!');
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click();

  await expect(page.getByRole('alert')).toContainText('Mot de passe actuel incorrect');
  await expect(page).toHaveURL(/\/profil$/);
});

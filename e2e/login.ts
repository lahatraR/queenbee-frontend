import { Page, expect } from '@playwright/test';
import { totp } from './totp';

// Demo accounts loaded by the backend dev profile (see queenbee-backend README).
export const PASSWORD = 'QueenBee2026!';
// Public dev-only secret, also printed in the backend README.
export const DEV_TOTP_SECRET = 'BAOAAXBI7B2RTI7SAEYQ35IJCKUR6JRN'; // gitleaks:allow

/** Signs in through the login screen (MFA step included) and waits until it is done. */
export async function signIn(page: Page, email: string, withMfa = true): Promise<void> {
  if (!page.url().includes('/connexion')) {
    await page.goto('/connexion');
  }
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  if (withMfa) {
    await expect(page.getByRole('heading', { name: 'Vérification en deux étapes' })).toBeVisible();
    await page.getByLabel('Code de vérification à 6 chiffres').fill(totp(DEV_TOTP_SECRET));
  }
  // Signed in once the app has left the login screen.
  await expect(page).not.toHaveURL(/\/connexion/);
}

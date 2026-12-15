import { formatDate } from '@angular/common';
import { ApiError } from '../../../core/api/api-error';
import { APP_LOCALE } from '../../../core/i18n/locale';

/** User-facing message for a failed login step: what happened, then what to do. */
export function loginErrorMessage(error: ApiError, step: 'password' | 'code'): string {
  if (error.code === 'account-locked') {
    const until = error.lockedUntil ? formatDate(error.lockedUntil, 'HH:mm', APP_LOCALE) : null;
    return until
      ? `Compte bloqué après 5 essais incorrects. Réessayez à partir de ${until}.`
      : 'Compte bloqué après 5 essais incorrects. Réessayez dans 15 minutes.';
  }
  if (error.code === 'account-disabled') {
    return 'Ce compte est désactivé. Contactez votre administrateur.';
  }
  if (error.status === 401) {
    return step === 'password'
      ? 'E-mail ou mot de passe incorrect. Vérifiez vos informations puis réessayez.'
      : 'Code incorrect ou expiré. Saisissez le code affiché maintenant dans votre application.';
  }
  if (error.status === 0 || error.status >= 500) {
    return 'Le serveur ne répond pas. Vérifiez votre connexion puis réessayez.';
  }
  return 'La connexion a échoué. Réessayez.';
}

/** Why the user was signed out, from the ?raison= query parameter. */
export const SIGN_OUT_REASONS: Readonly<Record<string, string>> = {
  'mot-de-passe-modifie':
    'Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe : vos autres sessions ont été fermées.',
  'compte-bloque':
    'Compte bloqué après 5 essais incorrects : vous avez été déconnecté. Réessayez dans 15 minutes.',
};

export const MOBILE_ONLY_MESSAGE =
  "L'espace web est réservé aux coordinateurs, gestionnaires et administrateurs. Utilisez l'application mobile QueenBee.";

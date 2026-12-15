import { ApiError } from '../../../core/api/api-error';

/** User-facing message for a refused password change: what happened, then what to do. */
export function passwordChangeErrorMessage(error: ApiError): string {
  switch (error.errorCode) {
    case 'INVALID_CURRENT_PASSWORD':
      return 'Mot de passe actuel incorrect. Après 5 essais incorrects, le compte est bloqué 15 minutes.';
    case 'SAME_PASSWORD':
      return "Le nouveau mot de passe doit être différent de l'actuel.";
    case 'PASSWORD_TOO_LONG':
      return 'Mot de passe trop long : les lettres accentuées comptent double. Raccourcissez-le.';
  }
  if (error.code === 'validation') {
    return 'Le nouveau mot de passe doit contenir entre 8 et 72 caractères.';
  }
  if (error.status === 0 || error.status >= 500) {
    return 'Le serveur ne répond pas. Vérifiez votre connexion puis réessayez.';
  }
  return 'Le changement de mot de passe a échoué. Réessayez.';
}

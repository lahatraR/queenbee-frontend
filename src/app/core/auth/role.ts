/** Business roles, spelled exactly as the API returns them. */
export type Role = 'APICULTEUR' | 'COORDINATEUR' | 'GESTIONNAIRE' | 'ADMINISTRATEUR';

export const ROLE_LABELS: Record<Role, string> = {
  APICULTEUR: 'Apiculteur',
  COORDINATEUR: 'Coordinateur',
  GESTIONNAIRE: 'Gestionnaire',
  ADMINISTRATEUR: 'Administrateur',
};

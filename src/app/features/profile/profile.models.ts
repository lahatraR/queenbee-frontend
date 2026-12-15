import { Role } from '../../core/auth/role';

/** Mirrors AuthDtos.UserProfileResponse (GET /api/v1/moi). */
export interface UserProfile {
  id: string;
  email: string;
  telephone: string | null;
  nom: string;
  prenom: string;
  langue: string;
  role: Role;
  mfaActive: boolean;
  compteCreeLe: string;
  accessibleSiteIds: string[];
}

/** Body of PUT /api/v1/moi. */
export interface ProfileUpdate {
  nom: string;
  prenom: string;
  telephone: string | null;
  langue: string;
}

export type ActivityType = 'CONNEXION' | 'MODIFICATION_PROFIL' | 'AUTRE';

/** Mirrors ActivityResponse (GET /api/v1/moi/historique). */
export interface Activity {
  horodatage: string;
  type: ActivityType;
  objet: string | null;
  adresseIp: string | null;
}

/** The fields of SiteResponse (GET /api/v1/sites) that the profile shows. */
export interface Site {
  idSite: string;
  codeSite: string;
  nomSite: string;
  region: string | null;
}

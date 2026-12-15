import { UserSummary } from '../core/auth/auth.models';
import { Role } from '../core/auth/role';
import { UserProfile } from '../features/profile/profile.models';

/** Test user; only the role usually matters. */
export function aUser(role: Role = 'COORDINATEUR'): UserSummary {
  return { id: 'u-1', email: 'awa@example.org', prenom: 'Awa', nom: 'Diallo', role, langue: 'fr' };
}

/** Test profile as GET /api/v1/moi returns it. */
export function aProfile(role: Role = 'COORDINATEUR'): UserProfile {
  return {
    id: 'u-1',
    email: 'awa@example.org',
    telephone: '+221 77 123 45 67',
    nom: 'Diallo',
    prenom: 'Awa',
    langue: 'fr',
    role,
    mfaActive: true,
    compteCreeLe: '2025-03-01T09:00:00Z',
    accessibleSiteIds: ['site-casa'],
  };
}

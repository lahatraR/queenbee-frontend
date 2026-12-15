import { UserSummary } from '../core/auth/auth.models';
import { Role } from '../core/auth/role';

/** Test user; only the role usually matters. */
export function aUser(role: Role = 'COORDINATEUR'): UserSummary {
  return { id: 'u-1', email: 'awa@example.org', prenom: 'Awa', nom: 'Diallo', role, langue: 'fr' };
}

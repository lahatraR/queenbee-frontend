import { Route } from '@angular/router';
import { routes } from '../../app.routes';
import { roleGuard } from '../auth/auth.guards';
import { Role } from '../auth/role';
import { COMMON_PATHS, NAVIGATION, canOpen, homePathFor } from './navigation';

const ROLES = Object.keys(NAVIGATION) as Role[];
const shellChildren = routes.find((route) => route.path === '')?.children ?? [];
const businessPaths = shellChildren
  .filter((route: Route) => route.canActivate?.includes(roleGuard))
  .map((route) => `/${route.path}`);

describe('navigation', () => {
  it('gives every menu entry and common page a protected route, and nothing more', () => {
    const menuPaths = new Set(ROLES.flatMap((role) => NAVIGATION[role].map((item) => item.path)));
    const allowedPaths = [...menuPaths, ...COMMON_PATHS];

    expect(allowedPaths.sort()).toEqual([...businessPaths].sort());
  });

  it('opens the first menu page at "/" and nothing for beekeepers', () => {
    expect(homePathFor('COORDINATEUR')).toBe('/mon-site');
    expect(homePathFor('GESTIONNAIRE')).toBe('/tableau-de-bord');
    expect(homePathFor('ADMINISTRATEUR')).toBe('/tableau-de-bord');
    expect(homePathFor('APICULTEUR')).toBeNull();
  });

  it.each<[Role, string, boolean]>([
    ['COORDINATEUR', '/ruches', true],
    ['COORDINATEUR', '/ruches/42?onglet=mesures', true],
    ['COORDINATEUR', '/admin/utilisateurs', false],
    ['COORDINATEUR', '/analytics', false],
    ['GESTIONNAIRE', '/rapports', true],
    ['GESTIONNAIRE', '/admin/seuils', false],
    ['ADMINISTRATEUR', '/admin/seuils', true],
    ['ADMINISTRATEUR', '/ruches', false],
    ['APICULTEUR', '/ruches', false],
    ['COORDINATEUR', '/profil', true],
    ['GESTIONNAIRE', '/profil', true],
    ['ADMINISTRATEUR', '/profil', true],
    ['APICULTEUR', '/profil', false],
  ])('%s may open %s: %s', (role, url, expected) => {
    expect(canOpen(role, url)).toBe(expected);
  });

  it('does not mistake a longer path for a sub-page', () => {
    expect(canOpen('COORDINATEUR', '/ruches-archivees')).toBe(false);
  });
});

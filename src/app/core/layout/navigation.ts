import { Role } from '../auth/role';
import { IconName } from '../../shared/ui/icon/icons';

export interface NavItem {
  label: string;
  icon: IconName;
  path: string;
}

/** Sidebar menu of each role, as drawn in the web mockups. */
export const NAVIGATION: Record<Role, readonly NavItem[]> = {
  // Beekeepers use the mobile app only.
  APICULTEUR: [],
  COORDINATEUR: [
    { label: 'Mon site', icon: 'home', path: '/mon-site' },
    { label: 'Ruches', icon: 'hive', path: '/ruches' },
    { label: 'Visites', icon: 'calendar_month', path: '/visites' },
    { label: 'Récoltes à valider', icon: 'inventory_2', path: '/recoltes' },
    { label: 'Alertes', icon: 'notifications', path: '/alertes' },
  ],
  GESTIONNAIRE: [
    { label: 'Tableau de bord', icon: 'dashboard', path: '/tableau-de-bord' },
    { label: 'Ruches', icon: 'hive', path: '/ruches' },
    { label: "Centre d'alertes", icon: 'notifications', path: '/alertes' },
    { label: 'Analytics', icon: 'analytics', path: '/analytics' },
    { label: 'Rapports bailleurs', icon: 'description', path: '/rapports' },
  ],
  ADMINISTRATEUR: [
    { label: 'Tableau de bord', icon: 'dashboard', path: '/tableau-de-bord' },
    { label: 'Utilisateurs', icon: 'group', path: '/admin/utilisateurs' },
    { label: "Seuils d'alerte", icon: 'tune', path: '/admin/seuils' },
    { label: 'Infrastructure & audit', icon: 'dns', path: '/admin/infrastructure' },
    { label: 'Alertes sécurité', icon: 'shield', path: '/admin/alertes-securite' },
  ],
};

/** Pages outside the menus that every role with web access may open. */
export const PROFILE_PATH = '/profil';
export const COMMON_PATHS: readonly string[] = [PROFILE_PATH];

/** First page of the role's menu, opened at "/"; null for roles without web access. */
export function homePathFor(role: Role): string | null {
  return NAVIGATION[role][0]?.path ?? null;
}

/**
 * A role may open a page when it is in its menu, sub-pages included
 * (/ruches/42 follows /ruches). The menu is the only list of access rights,
 * plus the common pages (profile) for roles that use the web app at all.
 */
export function canOpen(role: Role, url: string): boolean {
  const path = url.split(/[?#]/)[0];
  const menu = NAVIGATION[role];
  if (menu.length > 0 && COMMON_PATHS.includes(path)) {
    return true;
  }
  return menu.some((item) => path === item.path || path.startsWith(`${item.path}/`));
}

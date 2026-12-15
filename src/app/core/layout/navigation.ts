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

import { Routes } from '@angular/router';
import { authGuard, guestGuard, redirectToHome, roleGuard } from './core/auth/auth.guards';
import { Shell } from './core/layout/shell/shell';

const statusPage = () => import('./features/status-page/status-page').then((m) => m.StatusPage);

/**
 * A business screen. Who may open it is decided by the menus in
 * core/layout/navigation.ts; until its card is built, it says "Bientôt disponible".
 */
function page(path: string, title: string): Routes[number] {
  return {
    path,
    title: `${title} · QueenBee`,
    canActivate: [roleGuard],
    loadComponent: statusPage,
    data: {
      heading: 'Bientôt disponible',
      message: `L'écran « ${title} » arrive dans une prochaine version de QueenBee.`,
      icon: 'construction',
    },
  };
}

// Screens are lazy-loaded: each one only downloads when visited.
export const routes: Routes = [
  {
    path: 'connexion',
    title: 'Connexion · QueenBee',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: redirectToHome },
      page('mon-site', 'Mon site'),
      page('tableau-de-bord', 'Tableau de bord'),
      page('ruches', 'Ruches'),
      page('visites', 'Visites'),
      page('recoltes', 'Récoltes à valider'),
      page('alertes', 'Alertes'),
      page('analytics', 'Analytics'),
      page('rapports', 'Rapports bailleurs'),
      page('admin/utilisateurs', 'Utilisateurs'),
      page('admin/seuils', "Seuils d'alerte"),
      page('admin/infrastructure', 'Infrastructure & audit'),
      page('admin/alertes-securite', 'Alertes sécurité'),
      {
        path: 'profil',
        title: 'Mon profil · QueenBee',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'acces-refuse',
        title: 'Accès refusé · QueenBee',
        loadComponent: statusPage,
        data: {
          heading: 'Accès refusé',
          message:
            "Cette page n'est pas disponible pour votre rôle. Utilisez le menu pour accéder à vos écrans.",
          icon: 'block',
        },
      },
      {
        path: '**',
        title: 'Page introuvable · QueenBee',
        loadComponent: statusPage,
        data: {
          heading: 'Page introuvable',
          message: "Cette adresse n'existe pas. Vérifiez le lien ou revenez à l'accueil.",
          icon: 'search_off',
        },
      },
    ],
  },
];

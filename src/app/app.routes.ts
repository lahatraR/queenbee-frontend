import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { Shell } from './core/layout/shell/shell';

// Feature screens are lazy-loaded: each one only downloads when visited.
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
      {
        path: '',
        title: 'Accueil · QueenBee',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
      {
        path: '**',
        title: 'Bientôt disponible · QueenBee',
        loadComponent: () => import('./features/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
    ],
  },
];

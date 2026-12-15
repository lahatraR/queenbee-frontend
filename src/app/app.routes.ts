import { Routes } from '@angular/router';
import { Shell } from './core/layout/shell/shell';

// Feature screens are lazy-loaded: each one only downloads when visited.
export const routes: Routes = [
  {
    path: '',
    component: Shell,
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

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/ui/button/button';

/** Shown for menu entries whose screen is not built yet: no fake data. */
@Component({
  selector: 'qb-coming-soon',
  imports: [RouterLink, Button],
  template: `
    <h1>Bientôt disponible</h1>
    <p>Cet écran arrive dans une prochaine version de QueenBee.</p>
    <a qb-button variant="secondary" routerLink="/">Revenir à l'accueil</a>
  `,
  styles: `
    p {
      margin: var(--qb-space-2) 0 var(--qb-space-6);
      color: var(--qb-ardoise);
    }
  `,
})
export class ComingSoon {}

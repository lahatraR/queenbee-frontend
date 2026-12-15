import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionStore } from '../../core/auth/session.store';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';

/**
 * Full-page message: screen not built yet, access refused or page not found.
 * The text comes from the route's data, so one component serves all three.
 */
@Component({
  selector: 'qb-status-page',
  imports: [RouterLink, Button, Icon],
  template: `
    <qb-icon [name]="icon()" [size]="48" />
    <h1>{{ heading() }}</h1>
    <p>{{ message() }}</p>
    @if (session.isSignedIn()) {
      <a qb-button variant="secondary" routerLink="/">Revenir à l'accueil</a>
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: var(--qb-space-2);
    }
    qb-icon {
      color: var(--qb-miel);
    }
    p {
      margin: 0 0 var(--qb-space-4);
      color: var(--qb-ardoise);
    }
  `,
})
export class StatusPage {
  protected readonly session = inject(SessionStore);

  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly icon = input<IconName>('info');
}

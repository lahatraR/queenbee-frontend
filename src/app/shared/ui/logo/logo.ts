import { Component } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * QueenBee wordmark: "Queen" in Propolis (or Cire on dark backgrounds),
 * "Bee" in Miel. Replace the hive icon with the official logo SVG when
 * the design team delivers it.
 */
@Component({
  selector: 'qb-logo',
  imports: [Icon],
  template: `<qb-icon name="hive" [size]="32" /><span>Queen<em>Bee</em></span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--qb-space-2);
      font: 700 1.375rem/1 var(--qb-font);
      color: inherit;
    }
    qb-icon,
    em {
      color: var(--qb-miel);
      font-style: normal;
    }
  `,
})
export class Logo {}

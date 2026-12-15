import { Component, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';

/** Dashboard key figure: a label, a value and an optional hint. */
@Component({
  selector: 'qb-kpi-card',
  imports: [Icon],
  template: `
    <div class="qb-kpi__header">
      <span>{{ label() }}</span>
      @if (icon(); as name) {
        <qb-icon [name]="name" [size]="20" />
      }
    </div>
    <p class="qb-kpi__value">{{ value() }}</p>
    @if (hint()) {
      <p class="qb-caption">{{ hint() }}</p>
    }
  `,
  styleUrl: './kpi-card.scss',
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input<IconName>();
  readonly hint = input<string>();
}

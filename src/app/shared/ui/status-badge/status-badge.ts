import { Component, computed, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';

export type HealthStatus = 'saine' | 'a-surveiller' | 'risque-eleve' | 'critique' | 'hors-ligne';

const STATUSES: Record<HealthStatus, { label: string; icon: IconName }> = {
  saine: { label: 'Saine', icon: 'check_circle' },
  'a-surveiller': { label: 'À surveiller', icon: 'visibility' },
  'risque-eleve': { label: 'Risque élevé', icon: 'warning' },
  critique: { label: 'Critique', icon: 'error' },
  'hors-ligne': { label: 'Hors ligne', icon: 'cloud_off' },
};

/** Hive health badge: never colour alone, always an icon and a label. */
@Component({
  selector: 'qb-status-badge',
  imports: [Icon],
  template: `<qb-icon [name]="meta().icon" [size]="16" />{{ meta().label }}`,
  host: { '[class]': '"qb-status--" + status()' },
  styleUrl: './status-badge.scss',
})
export class StatusBadge {
  readonly status = input.required<HealthStatus>();

  protected readonly meta = computed(() => STATUSES[this.status()]);
}

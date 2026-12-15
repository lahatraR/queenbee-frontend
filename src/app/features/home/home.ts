import { Component } from '@angular/core';
import { Button } from '../../shared/ui/button/button';
import { KpiCard } from '../../shared/ui/kpi-card/kpi-card';
import { HealthStatus, StatusBadge } from '../../shared/ui/status-badge/status-badge';

/** Landing page until the role dashboards exist; also previews the base components. */
@Component({
  selector: 'qb-home',
  imports: [Button, KpiCard, StatusBadge],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly statuses: readonly HealthStatus[] = [
    'saine',
    'a-surveiller',
    'risque-eleve',
    'critique',
    'hors-ligne',
  ];
}

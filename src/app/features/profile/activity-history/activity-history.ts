import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Button } from '../../../shared/ui/button/button';
import { Icon } from '../../../shared/ui/icon/icon';
import { IconName } from '../../../shared/ui/icon/icons';
import { ProfileApi } from '../profile.api';
import { Activity, ActivityType } from '../profile.models';

const PAGE_SIZE = 10;

const ACTIVITY_LABELS: Record<ActivityType, { label: string; icon: IconName }> = {
  CONNEXION: { label: 'Connexion', icon: 'login' },
  MODIFICATION_PROFIL: { label: 'Modification du profil', icon: 'person' },
  AUTRE: { label: 'Autre action', icon: 'history' },
};

/** The user's own recent actions, newest first, ten at a time. */
@Component({
  selector: 'qb-activity-history',
  imports: [DatePipe, Button, Icon],
  templateUrl: './activity-history.html',
  styleUrl: './activity-history.scss',
})
export class ActivityHistory {
  private readonly api = inject(ProfileApi);

  protected readonly labels = ACTIVITY_LABELS;
  protected readonly activities = signal<Activity[]>([]);
  protected readonly hasMore = signal(false);
  protected readonly loading = signal(false);
  protected readonly failed = signal(false);
  private nextPage = 0;

  constructor() {
    this.loadMore();
  }

  protected loadMore(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api.history(this.nextPage, PAGE_SIZE).subscribe({
      next: (page) => {
        this.activities.update((loaded) => [...loaded, ...page.content]);
        this.hasMore.set(!page.last);
        this.nextPage = page.page + 1;
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.failed.set(true);
      },
    });
  }
}

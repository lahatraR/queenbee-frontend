import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ROLE_LABELS } from '../../core/auth/role';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { ActivityHistory } from './activity-history/activity-history';
import { IdentityForm } from './identity-form/identity-form';
import { PasswordForm } from './password-form/password-form';
import { ProfileApi } from './profile.api';
import { Site, UserProfile } from './profile.models';

/**
 * "Mon profil", common to every web role (CDC 5.1: account, attached site, history).
 * Reached from the name at the bottom of the sidebar.
 */
@Component({
  selector: 'qb-profile',
  imports: [DatePipe, Button, Icon, ActivityHistory, IdentityForm, PasswordForm],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private readonly api = inject(ProfileApi);

  protected readonly profile = signal<UserProfile | null>(null);
  protected readonly loadFailed = signal(false);
  private readonly allSites = signal<Site[] | null>(null);

  protected readonly roleLabel = computed(() => {
    const profile = this.profile();
    return profile ? ROLE_LABELS[profile.role] : '';
  });

  /** Coordinators work on one site; managers and administrators see them all. */
  protected readonly coversAllSites = computed(() => {
    const role = this.profile()?.role;
    return role === 'GESTIONNAIRE' || role === 'ADMINISTRATEUR';
  });

  /** The user's sites by name; null while the list is loading or if it failed. */
  protected readonly sites = computed(() => {
    const profile = this.profile();
    const sites = this.allSites();
    if (!profile || !sites) return null;
    const ids = new Set(profile.accessibleSiteIds);
    return sites
      .filter((site) => ids.has(site.idSite))
      .sort((a, b) => a.nomSite.localeCompare(b.nomSite, 'fr'));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loadFailed.set(false);
    this.api.get().subscribe({
      next: (profile) => this.profile.set(profile),
      error: () => this.loadFailed.set(true),
    });
    // The site names are a bonus: without them the section says so and the rest still works.
    this.api.sites().subscribe({
      next: (sites) => this.allSites.set(sites),
      error: () => this.allSites.set(null),
    });
  }
}

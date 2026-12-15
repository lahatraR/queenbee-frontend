import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ROLE_LABELS } from '../../auth/role';
import { AuthService } from '../../auth/auth.service';
import { SessionStore } from '../../auth/session.store';
import { NoticeStore } from '../../notices/notice.store';
import { NAVIGATION, PROFILE_PATH } from '../navigation';
import { Icon } from '../../../shared/ui/icon/icon';
import { Logo } from '../../../shared/ui/logo/logo';

/** Authenticated layout: Propolis sidebar with the role menu, content on Cire. */
@Component({
  selector: 'qb-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Logo],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly session = inject(SessionStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly notices = inject(NoticeStore);

  protected readonly user = this.session.user;
  protected readonly profilePath = PROFILE_PATH;
  protected readonly navItems = computed(() => {
    const role = this.session.role();
    return role ? NAVIGATION[role] : [];
  });
  protected readonly roleLabel = computed(() => {
    const role = this.session.role();
    return role ? ROLE_LABELS[role] : null;
  });

  constructor() {
    // A message belongs to the page that caused it: clear it when the user moves on.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.notices.dismiss());
  }

  protected signOut(): void {
    this.auth.logout().subscribe(() => void this.router.navigate(['/connexion']));
  }
}

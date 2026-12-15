import { Injectable, computed, signal } from '@angular/core';
import { Role } from './role';

export interface SessionUser {
  id: string;
  prenom: string;
  nom: string;
  role: Role;
}

/**
 * Holds the signed-in user in memory. The login card fills it after
 * /auth/login and /auth/mfa/verifier; nothing is kept in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly current = signal<SessionUser | null>(null);

  readonly user = this.current.asReadonly();
  readonly role = computed(() => this.current()?.role ?? null);

  signIn(user: SessionUser): void {
    this.current.set(user);
  }

  signOut(): void {
    this.current.set(null);
  }
}

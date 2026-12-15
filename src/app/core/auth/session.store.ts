import { Injectable, computed, signal } from '@angular/core';
import { UserSummary } from './auth.models';

interface Session {
  user: UserSummary;
  accessToken: string;
}

/**
 * Signed-in user and access token, kept in memory only: nothing goes to
 * localStorage. After a page reload, AuthService restores the session
 * from the HttpOnly refresh cookie.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly current = signal<Session | null>(null);

  readonly user = computed(() => this.current()?.user ?? null);
  readonly role = computed(() => this.current()?.user.role ?? null);
  readonly accessToken = computed(() => this.current()?.accessToken ?? null);
  readonly isSignedIn = computed(() => this.current() !== null);

  open(user: UserSummary, accessToken: string): void {
    this.current.set({ user, accessToken });
  }

  /** Keeps the sidebar in step after the user edits their own name. */
  updateUser(changes: Partial<Pick<UserSummary, 'nom' | 'prenom'>>): void {
    this.current.update((session) =>
      session ? { ...session, user: { ...session.user, ...changes } } : session,
    );
  }

  close(): void {
    this.current.set(null);
  }
}

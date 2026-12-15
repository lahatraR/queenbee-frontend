import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, firstValueFrom, map, of, shareReplay, tap } from 'rxjs';
import { AuthApi } from './auth.api';
import { AuthResponse } from './auth.models';
import { SessionStore } from './session.store';

/** Outcome of the password step: either signed in, or a TOTP code is needed. */
export type LoginStep = { kind: 'signed-in' } | { kind: 'mfa'; mfaToken: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApi);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);

  /** Shared by every request that fails with 401 at the same time: one refresh, not one each. */
  private refreshInFlight: Observable<string> | null = null;

  readonly accessToken = this.session.accessToken;

  login(email: string, password: string): Observable<LoginStep> {
    return this.api.login(email, password).pipe(
      map((response): LoginStep => {
        if (response.mfaRequired && response.mfaToken) {
          return { kind: 'mfa', mfaToken: response.mfaToken };
        }
        this.open(response);
        return { kind: 'signed-in' };
      }),
    );
  }

  verifyMfa(mfaToken: string, code: string): Observable<void> {
    return this.api.verifyMfa(mfaToken, code).pipe(map((response) => this.open(response)));
  }

  /** Gets a new access token from the refresh cookie; errors if the session is over. */
  refreshAccessToken(): Observable<string> {
    this.refreshInFlight ??= this.api.refresh().pipe(
      map((response) => {
        this.open(response);
        return response.accessToken as string;
      }),
      finalize(() => (this.refreshInFlight = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.refreshInFlight;
  }

  /** Run once at startup: a valid refresh cookie signs the user back in after a reload. */
  restoreSession(): Promise<unknown> {
    return firstValueFrom(this.refreshAccessToken().pipe(catchError(() => of(null))));
  }

  logout(): Observable<void> {
    return this.api.logout().pipe(
      catchError(() => of(undefined)),
      tap(() => this.session.close()),
      map(() => undefined),
    );
  }

  /** The refresh failed: drop the session and send the user back to the login screen. */
  expireSession(): void {
    this.session.close();
    void this.router.navigate(['/connexion'], {
      queryParams: { returnUrl: this.router.url },
    });
  }

  private open(response: AuthResponse): void {
    if (!response.accessToken) {
      throw new Error('The API answered without an access token');
    }
    this.session.open(response.user, response.accessToken);
  }
}

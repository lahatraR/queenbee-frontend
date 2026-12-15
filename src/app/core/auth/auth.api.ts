import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse } from './auth.models';

const AUTH_URL = '/api/v1/auth';

/** HTTP calls of the auth endpoints. The refresh cookie travels on its own (same origin). */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/login`, { email, password, platform: 'WEB' });
  }

  verifyMfa(mfaToken: string, code: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/mfa/verifier`, {
      mfaToken,
      code,
      platform: 'WEB',
    });
  }

  refresh(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/refresh`, {});
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${AUTH_URL}/logout`, {});
  }
}

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TEST_ROUTES } from '../../testing/routes';
import { aUser } from '../../testing/users';
import { AuthService, LoginStep } from './auth.service';
import { SessionStore } from './session.store';

describe('AuthService', () => {
  let auth: AuthService;
  let backend: HttpTestingController;
  let session: SessionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(TEST_ROUTES), provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionStore);
  });

  afterEach(() => backend.verify());

  it('asks for the TOTP code when the role needs MFA', () => {
    let step: LoginStep | undefined;
    auth.login('claire@example.org', 'secret').subscribe((result) => (step = result));

    const request = backend.expectOne('/api/v1/auth/login');
    expect(request.request.body).toEqual({
      email: 'claire@example.org',
      password: 'secret',
      platform: 'WEB',
    });
    request.flush({ mfaRequired: true, mfaToken: 'challenge', accessToken: null, user: aUser() });

    expect(step).toEqual({ kind: 'mfa', mfaToken: 'challenge' });
    expect(session.isSignedIn()).toBe(false);
  });

  it('opens the session once the code is accepted', () => {
    auth.verifyMfa('challenge', '123456').subscribe();
    backend
      .expectOne('/api/v1/auth/mfa/verifier')
      .flush({ mfaRequired: false, accessToken: 'jwt', user: aUser('GESTIONNAIRE') });

    expect(session.accessToken()).toBe('jwt');
    expect(session.role()).toBe('GESTIONNAIRE');
  });

  it('restores the session from the refresh cookie at startup', async () => {
    const restored = auth.restoreSession();
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush({ mfaRequired: false, accessToken: 'jwt', user: aUser() });
    await restored;

    expect(session.isSignedIn()).toBe(true);
  });

  it('starts signed out when there is no valid refresh cookie', async () => {
    const restored = auth.restoreSession();
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    await restored;

    expect(session.isSignedIn()).toBe(false);
  });

  it('signs out locally even if the API cannot be reached', () => {
    session.open(aUser(), 'jwt');
    auth.logout().subscribe();
    backend.expectOne('/api/v1/auth/logout').flush(null, { status: 0, statusText: 'Unknown' });

    expect(session.isSignedIn()).toBe(false);
  });
});

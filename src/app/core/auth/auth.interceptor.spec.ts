import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TEST_ROUTES } from '../../testing/routes';
import { aUser } from '../../testing/users';
import { authInterceptor } from './auth.interceptor';
import { SessionStore } from './session.store';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: SessionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(TEST_ROUTES),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionStore);
    session.open(aUser(), 'old-token');
  });

  afterEach(() => backend.verify());

  it('sends the access token to the API', () => {
    http.get('/api/v1/ruches').subscribe();

    const request = backend.expectOne('/api/v1/ruches');
    expect(request.request.headers.get('Authorization')).toBe('Bearer old-token');
    request.flush([]);
  });

  it('never sends the token to auth endpoints or other hosts', () => {
    http.post('/api/v1/auth/login', {}).subscribe();
    http.get('https://tile.openstreetmap.org/1/1/1.png').subscribe();

    expect(backend.expectOne('/api/v1/auth/login').request.headers.has('Authorization')).toBe(
      false,
    );
    expect(
      backend
        .expectOne('https://tile.openstreetmap.org/1/1/1.png')
        .request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('refreshes once for several 401s, then replays each request', () => {
    const results: unknown[] = [];
    http.get('/api/v1/ruches').subscribe((body) => results.push(body));
    http.get('/api/v1/alertes').subscribe((body) => results.push(body));

    backend.expectOne('/api/v1/ruches').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne('/api/v1/alertes').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush({ mfaRequired: false, accessToken: 'new-token', user: aUser() });

    const replays = backend.match((request) => request.url !== '/api/v1/auth/refresh');
    expect(replays.map((r) => r.request.headers.get('Authorization'))).toEqual([
      'Bearer new-token',
      'Bearer new-token',
    ]);
    replays.forEach((replay) => replay.flush(['ok']));
    expect(results).toEqual([['ok'], ['ok']]);
  });

  it('ends the session when the refresh fails', () => {
    let failed = false;
    http.get('/api/v1/ruches').subscribe({ error: () => (failed = true) });

    backend.expectOne('/api/v1/ruches').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(session.isSignedIn()).toBe(false);
  });
});

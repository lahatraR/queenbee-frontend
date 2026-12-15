import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FORBIDDEN_MESSAGE, forbiddenInterceptor } from './forbidden.interceptor';
import { NoticeStore } from './notice.store';

describe('forbiddenInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let notices: NoticeStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([forbiddenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    notices = TestBed.inject(NoticeStore);
  });

  it('tells the user when the API refuses an action, and still fails the call', () => {
    let failed = false;
    http.put('/api/v1/admin/seuils', {}).subscribe({ error: () => (failed = true) });

    backend.expectOne('/api/v1/admin/seuils').flush(null, { status: 403, statusText: 'Forbidden' });

    expect(notices.message()).toBe(FORBIDDEN_MESSAGE);
    expect(failed).toBe(true);
  });

  it('leaves login errors to the login screen', () => {
    http.post('/api/v1/auth/login', {}).subscribe({ error: () => undefined });

    backend.expectOne('/api/v1/auth/login').flush(null, { status: 403, statusText: 'Forbidden' });

    expect(notices.message()).toBeNull();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TEST_ROUTES } from '../../../testing/routes';
import { SessionStore } from '../../../core/auth/session.store';
import { aUser } from '../../../testing/users';
import { Login } from './login';
import { MOBILE_ONLY_MESSAGE } from './login-errors';

describe('Login', () => {
  let backend: HttpTestingController;
  let navigated: string[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter(TEST_ROUTES), provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    navigated = [];
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockImplementation((url) => {
      navigated.push(String(url));
      return Promise.resolve(true);
    });
  });

  afterEach(() => backend.verify());

  async function render(returnUrl?: string) {
    const fixture = TestBed.createComponent(Login);
    if (returnUrl) fixture.componentRef.setInput('returnUrl', returnUrl);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const type = (selector: string, value: string) => {
      const input = element.querySelector(selector) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submitPassword = async () => {
      type('input[type=email]', 'claire@example.org');
      type('input[autocomplete=current-password]', 'secret');
      element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
      await fixture.whenStable();
    };
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, element, type, submitPassword, settle };
  }

  it('does not call the API while the form is incomplete', async () => {
    const { element, settle } = await render();

    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await settle();

    expect(element.textContent).toContain('Saisissez une adresse e-mail valide.');
    backend.expectNone('/api/v1/auth/login');
  });

  it('goes to the code step for MFA roles, then opens the requested page', async () => {
    const { element, type, submitPassword, settle } = await render('/ruches');
    await submitPassword();
    backend
      .expectOne('/api/v1/auth/login')
      .flush({ mfaRequired: true, mfaToken: 'challenge', accessToken: null, user: aUser() });
    await settle();

    expect(element.querySelector('h1')?.textContent).toContain('Vérification en deux étapes');

    type('#qb-code-field', '123456');
    const verify = backend.expectOne('/api/v1/auth/mfa/verifier');
    expect(verify.request.body).toMatchObject({ mfaToken: 'challenge', code: '123456' });
    verify.flush({ mfaRequired: false, accessToken: 'jwt', user: aUser() });
    await settle();

    expect(navigated).toEqual(['/ruches']);
  });

  it('never redirects outside the app after sign-in', async () => {
    const { submitPassword } = await render('//evil.example/phish');
    await submitPassword();
    backend
      .expectOne('/api/v1/auth/login')
      .flush({ mfaRequired: false, accessToken: 'jwt', user: aUser('GESTIONNAIRE') });

    expect(navigated).toEqual(['/']);
  });

  it('tells the user when the account is locked and until when', async () => {
    const { element, submitPassword, settle } = await render();
    await submitPassword();
    backend.expectOne('/api/v1/auth/login').flush(
      {
        type: 'https://queenbee.api/errors/account-locked',
        lockedUntil: '2026-12-15T14:15:00Z',
      },
      { status: 423, statusText: 'Locked' },
    );
    await settle();

    const alert = element.querySelector('[role=alert]')?.textContent ?? '';
    expect(alert).toContain('Compte bloqué après 5 essais incorrects');
    expect(alert).toMatch(/Réessayez à partir de \d\d:\d\d/);
  });

  it.each([
    ['mot-de-passe-modifie', 'Mot de passe modifié'],
    ['compte-bloque', 'Compte bloqué après 5 essais incorrects'],
  ])('explains why the user was signed out (?raison=%s)', async (raison, text) => {
    const fixture = TestBed.createComponent(Login);
    fixture.componentRef.setInput('raison', raison);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role=status]')?.textContent).toContain(text);
  });

  it('ignores an unknown sign-out reason', async () => {
    const fixture = TestBed.createComponent(Login);
    fixture.componentRef.setInput('raison', '<script>');
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role=status]')).toBeNull();
  });

  it('sends beekeepers to the mobile app and signs them out', async () => {
    const { element, submitPassword, settle } = await render();
    await submitPassword();
    backend
      .expectOne('/api/v1/auth/login')
      .flush({ mfaRequired: false, accessToken: 'jwt', user: aUser('APICULTEUR') });
    backend.expectOne('/api/v1/auth/logout').flush(null);
    await settle();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(MOBILE_ONLY_MESSAGE);
    expect(TestBed.inject(SessionStore).isSignedIn()).toBe(false);
    expect(navigated).toEqual([]);
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SessionStore } from '../../../core/auth/session.store';
import { TEST_ROUTES } from '../../../testing/routes';
import { aUser } from '../../../testing/users';
import { PasswordForm } from './password-form';

describe('PasswordForm', () => {
  let backend: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PasswordForm],
      providers: [provideRouter(TEST_ROUTES), provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    TestBed.inject(SessionStore).open(aUser(), 'access-token');
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => backend.verify());

  async function render() {
    const fixture = TestBed.createComponent(PasswordForm);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const fill = async (actuel: string, nouveau: string, confirmation = nouveau) => {
      for (const [name, value] of Object.entries({ actuel, nouveau, confirmation })) {
        const input = element.querySelector<HTMLInputElement>(`input[formControlName=${name}]`)!;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
      element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
      await fixture.whenStable();
    };
    return { fixture, element, fill };
  }

  it('checks the new password before calling the API', async () => {
    const { element, fill } = await render();

    await fill('QueenBee2026!', 'court');
    expect(element.textContent).toContain('Entre 8 et 72 caractères');

    await fill('QueenBee2026!', 'Nouveau2026!', 'Nouveau2027!');
    expect(element.textContent).toContain('ne correspondent pas');

    await fill('QueenBee2026!', 'QueenBee2026!');
    expect(element.textContent).toContain("différent de l'actuel");

    backend.expectNone('/api/v1/moi/mot-de-passe');
  });

  it('sends both passwords, then signs out and explains why on the login screen', async () => {
    const { fill } = await render();

    await fill('QueenBee2026!', 'Nouveau2026!');
    const request = backend.expectOne('/api/v1/moi/mot-de-passe');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      motDePasseActuel: 'QueenBee2026!',
      nouveauMotDePasse: 'Nouveau2026!',
    });
    request.flush(null, { status: 204, statusText: 'No Content' });
    backend.expectOne('/api/v1/auth/logout').flush(null);

    expect(TestBed.inject(SessionStore).isSignedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/connexion'], {
      queryParams: { raison: 'mot-de-passe-modifie' },
    });
  });

  it('keeps the user signed in when the current password is wrong', async () => {
    const { fixture, element, fill } = await render();

    await fill('mauvais-mdp', 'Nouveau2026!');
    backend.expectOne('/api/v1/moi/mot-de-passe').flush(
      {
        type: 'https://queenbee.api/errors/business-rule',
        errorCode: 'INVALID_CURRENT_PASSWORD',
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(
      'Mot de passe actuel incorrect',
    );
    expect(element.querySelector<HTMLInputElement>('input[formControlName=actuel]')?.value).toBe(
      '',
    );
    expect(TestBed.inject(SessionStore).isSignedIn()).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('signs out when the fifth wrong password locks the account', async () => {
    const { fill } = await render();

    await fill('mauvais-mdp', 'Nouveau2026!');
    backend
      .expectOne('/api/v1/moi/mot-de-passe')
      .flush(
        { type: 'https://queenbee.api/errors/account-locked', lockedUntil: '2026-12-15T15:00:00Z' },
        { status: 423, statusText: 'Locked' },
      );
    backend.expectOne('/api/v1/auth/logout').flush(null);

    expect(navigate).toHaveBeenCalledWith(['/connexion'], {
      queryParams: { raison: 'compte-bloque' },
    });
  });
});

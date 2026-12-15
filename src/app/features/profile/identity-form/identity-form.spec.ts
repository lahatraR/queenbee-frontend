import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionStore } from '../../../core/auth/session.store';
import { aProfile, aUser } from '../../../testing/users';
import { UserProfile } from '../profile.models';
import { IdentityForm } from './identity-form';

describe('IdentityForm', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IdentityForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    TestBed.inject(SessionStore).open(aUser(), 'access-token');
  });

  afterEach(() => backend.verify());

  async function render(profile: UserProfile = aProfile()) {
    const fixture = TestBed.createComponent(IdentityForm);
    fixture.componentRef.setInput('profile', profile);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const type = (name: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(`input[formControlName=${name}]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      fixture.detectChanges();
      element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
      await fixture.whenStable();
    };
    return { fixture, element, type, submit };
  }

  it('fills the form with the current profile', async () => {
    const { element } = await render();

    const value = (name: string) =>
      element.querySelector<HTMLInputElement>(`input[formControlName=${name}]`)?.value;
    expect(value('prenom')).toBe('Awa');
    expect(value('nom')).toBe('Diallo');
    expect(value('telephone')).toBe('+221 77 123 45 67');
  });

  it('keeps the save button disabled until something changes', async () => {
    const { element } = await render();

    expect(element.querySelector<HTMLButtonElement>('button[type=submit]')?.disabled).toBe(true);
  });

  it('saves trimmed values, keeps the language and renames the sidebar', async () => {
    const { fixture, element, type, submit } = await render();
    const saved: UserProfile[] = [];
    fixture.componentInstance.saved.subscribe((profile) => saved.push(profile));

    type('prenom', '  Awa-Marie ');
    type('telephone', '   ');
    await submit();

    const request = backend.expectOne('/api/v1/moi');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      prenom: 'Awa-Marie',
      nom: 'Diallo',
      telephone: null,
      langue: 'fr',
    });
    const updated = { ...aProfile(), prenom: 'Awa-Marie', telephone: null };
    request.flush(updated);
    await fixture.whenStable();

    expect(element.querySelector('[role=status]')?.textContent).toContain('enregistrées');
    expect(TestBed.inject(SessionStore).user()?.prenom).toBe('Awa-Marie');
    expect(saved).toEqual([updated]);
  });

  it('refuses an empty name or a malformed phone number without calling the API', async () => {
    const { element, type, submit } = await render();

    type('nom', '');
    type('telephone', 'appelez-moi');
    await submit();

    backend.expectNone('/api/v1/moi');
    expect(element.textContent).toContain('Saisissez votre nom');
    expect(element.textContent).toContain('Numéro invalide');
  });

  it('says so when saving fails', async () => {
    const { fixture, element, type, submit } = await render();

    type('nom', 'Diatta');
    await submit();
    backend.expectOne('/api/v1/moi').flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(
      "L'enregistrement a échoué",
    );
    expect(TestBed.inject(SessionStore).user()?.nom).toBe('Diallo');
  });
});

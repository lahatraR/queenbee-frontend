import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TEST_ROUTES } from '../../../testing/routes';
import { Role } from '../../auth/role';
import { SessionStore } from '../../auth/session.store';
import { NoticeStore } from '../../notices/notice.store';
import { NAVIGATION } from '../navigation';
import { aUser } from '../../../testing/users';
import { Shell } from './shell';

describe('Shell', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Shell],
      providers: [provideRouter(TEST_ROUTES), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  async function render(role: Role | null): Promise<HTMLElement> {
    if (role) {
      TestBed.inject(SessionStore).open(aUser(role), 'access-token');
    }
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function menuLabels(element: HTMLElement): string[] {
    return [...element.querySelectorAll('nav a')].map((link) => link.textContent?.trim() ?? '');
  }

  it.each<Role>(['COORDINATEUR', 'GESTIONNAIRE', 'ADMINISTRATEUR'])(
    'shows the %s menu',
    async (role) => {
      const element = await render(role);

      expect(menuLabels(element)).toEqual(NAVIGATION[role].map((item) => item.label));
    },
  );

  it('shows the user name and role', async () => {
    const element = await render('COORDINATEUR');

    expect(element.querySelector('.qb-sidebar__user')?.textContent).toContain('Awa Diallo');
    expect(element.querySelector('.qb-sidebar__user')?.textContent).toContain('Coordinateur');
  });

  it('opens the profile from the user name', async () => {
    const element = await render('ADMINISTRATEUR');

    const link = element.querySelector<HTMLAnchorElement>('.qb-sidebar__profile');
    expect(link?.getAttribute('href')).toBe('/profil');
    expect(link?.textContent).toContain('Mon profil');
    expect(link?.textContent).toContain('Awa Diallo');
  });

  it('shows the new name as soon as the profile is saved', async () => {
    const element = await render('COORDINATEUR');

    TestBed.inject(SessionStore).updateUser({ prenom: 'Awa-Marie' });
    TestBed.tick();

    expect(element.querySelector('.qb-sidebar__name')?.textContent).toContain('Awa-Marie Diallo');
  });

  it('shows no menu when nobody is signed in', async () => {
    const element = await render(null);

    expect(menuLabels(element)).toEqual([]);
    expect(element.textContent).toContain('Non connecté');
  });

  it('signs the user out through the API', async () => {
    const element = await render('GESTIONNAIRE');

    element.querySelector<HTMLButtonElement>('.qb-sidebar__logout')?.click();
    TestBed.inject(HttpTestingController).expectOne('/api/v1/auth/logout').flush(null);

    expect(TestBed.inject(SessionStore).user()).toBeNull();
  });

  it('shows an API refusal until the user closes it', async () => {
    const element = await render('COORDINATEUR');
    const notices = TestBed.inject(NoticeStore);

    notices.show("Vous n'avez pas les droits pour cette action.");
    TestBed.tick();
    expect(element.querySelector('[role=alert]')?.textContent).toContain('pas les droits');

    element.querySelector<HTMLButtonElement>('.qb-notice button')?.click();
    TestBed.tick();
    expect(element.querySelector('.qb-notice')).toBeNull();
  });

  it('clears the message when the user changes page', async () => {
    await render('COORDINATEUR');
    const notices = TestBed.inject(NoticeStore);
    notices.show("Vous n'avez pas les droits pour cette action.");

    await TestBed.inject(Router).navigateByUrl('/ailleurs');

    expect(notices.message()).toBeNull();
  });
});

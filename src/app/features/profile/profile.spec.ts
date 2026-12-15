import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { APP_LOCALE } from '../../core/i18n/locale';
import { Role } from '../../core/auth/role';
import { TEST_ROUTES } from '../../testing/routes';
import { aProfile } from '../../testing/users';
import { Profile } from './profile';
import { Site, UserProfile } from './profile.models';

const SITES: Site[] = [
  { idSite: 'site-man', codeSite: 'CI-MAN', nomSite: 'Man', region: 'Tonkpi' },
  { idSite: 'site-casa', codeSite: 'SN-CASA', nomSite: 'Casamance', region: 'Ziguinchor' },
];

describe('Profile', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter(TEST_ROUTES),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: APP_LOCALE },
      ],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  async function render(profile: UserProfile = aProfile()) {
    const fixture = TestBed.createComponent(Profile);
    backend.expectOne('/api/v1/moi').flush(profile);
    backend.expectOne('/api/v1/sites').flush(SITES);
    await fixture.whenStable();
    backend
      .expectOne((request) => request.url === '/api/v1/moi/historique')
      .flush({
        content: [],
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
      });
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const section = (element: HTMLElement, id: string) =>
    element.querySelector(`[aria-labelledby=${id}]`)?.textContent ?? '';

  it('shows the account details set by the administrator', async () => {
    const element = await render();

    const identity = section(element, 'profile-identity');
    expect(identity).toContain('awa@example.org');
    expect(identity).toContain('Coordinateur');
    const security = section(element, 'profile-security');
    expect(security).toContain('Activée');
    expect(security).toContain('1 mars 2025');
  });

  it("shows a coordinator's attached site by name, and only that one", async () => {
    const element = await render();

    const sites = section(element, 'profile-sites');
    expect(sites).toContain('Site de rattachement');
    expect(sites).toContain('Casamance');
    expect(sites).not.toContain('Man');
  });

  it.each<Role>(['GESTIONNAIRE', 'ADMINISTRATEUR'])(
    'tells a %s that every active site is covered',
    async (role) => {
      const element = await render({
        ...aProfile(role),
        accessibleSiteIds: ['site-casa', 'site-man'],
      });

      const sites = section(element, 'profile-sites');
      expect(sites).toContain('tous les sites actifs (2)');
      expect(sites.indexOf('Casamance')).toBeLessThan(sites.indexOf('Man'));
    },
  );

  it('warns when the second factor is not active', async () => {
    const element = await render({ ...aProfile(), mfaActive: false });

    expect(section(element, 'profile-security')).toContain('Non activée');
  });

  it('offers to retry when the profile cannot be loaded', async () => {
    const fixture = TestBed.createComponent(Profile);
    backend.expectOne('/api/v1/moi').flush(null, { status: 503, statusText: 'Unavailable' });
    backend.expectOne('/api/v1/sites').flush(SITES);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role=alert]')?.textContent).toContain(
      'Impossible de charger votre profil',
    );

    element.querySelector<HTMLButtonElement>('.qb-profile__retry')?.click();
    backend.expectOne('/api/v1/moi').flush(aProfile());
    backend.expectOne('/api/v1/sites').flush(SITES);
    await fixture.whenStable();
    backend
      .expectOne((request) => request.url === '/api/v1/moi/historique')
      .flush({
        content: [],
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
      });

    expect(element.textContent).toContain('awa@example.org');
  });
});

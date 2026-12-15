import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Role } from '../../auth/role';
import { SessionStore } from '../../auth/session.store';
import { NAVIGATION } from '../navigation';
import { Shell } from './shell';

describe('Shell', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Shell],
      providers: [provideRouter([])],
    });
  });

  async function render(role: Role | null): Promise<HTMLElement> {
    if (role) {
      TestBed.inject(SessionStore).signIn({ id: '1', prenom: 'Awa', nom: 'Diallo', role });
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

  it('shows no menu when nobody is signed in', async () => {
    const element = await render(null);

    expect(menuLabels(element)).toEqual([]);
    expect(element.textContent).toContain('Non connecté');
  });

  it('signs the user out', async () => {
    const element = await render('GESTIONNAIRE');

    element.querySelector<HTMLButtonElement>('.qb-sidebar__logout')?.click();

    expect(TestBed.inject(SessionStore).user()).toBeNull();
  });
});

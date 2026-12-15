import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Page } from '../../../core/api/page';
import { Activity } from '../profile.models';
import { ActivityHistory } from './activity-history';

function aPage(content: Activity[], page: number, last: boolean): Page<Activity> {
  return { content, page, size: 10, totalElements: 0, totalPages: 0, first: page === 0, last };
}

const LOGIN: Activity = {
  horodatage: '2026-12-15T08:30:00Z',
  type: 'CONNEXION',
  objet: 'Auth',
  adresseIp: '196.207.1.10',
};
const PROFILE_EDIT: Activity = {
  horodatage: '2026-12-14T10:00:00Z',
  type: 'MODIFICATION_PROFIL',
  objet: 'Moi',
  adresseIp: null,
};

describe('ActivityHistory', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ActivityHistory],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  const historyCall = (page: number) =>
    backend.expectOne(
      (request) =>
        request.url === '/api/v1/moi/historique' &&
        request.params.get('page') === String(page) &&
        request.params.get('size') === '10',
    );

  const rows = (element: HTMLElement) =>
    [...element.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((cell) => cell.textContent?.trim()),
    );

  it('lists the activity with readable labels, then loads the next page on demand', async () => {
    const fixture = TestBed.createComponent(ActivityHistory);
    historyCall(0).flush(aPage([LOGIN], 0, false));
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(rows(element)).toEqual([
      [expect.stringMatching(/^15\/12\/2026 \d\d:30$/), 'Connexion', '196.207.1.10'],
    ]);

    element.querySelector<HTMLButtonElement>('button')?.click();
    historyCall(1).flush(aPage([PROFILE_EDIT], 1, true));
    await fixture.whenStable();

    expect(rows(element).map((row) => row[1])).toEqual(['Connexion', 'Modification du profil']);
    expect(rows(element)[1][2]).toBe('—');
    expect(element.querySelector('button')).toBeNull();
  });

  it('says when there is nothing yet', async () => {
    const fixture = TestBed.createComponent(ActivityHistory);
    historyCall(0).flush(aPage([], 0, true));
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Aucune activité');
  });

  it('offers to retry after an error', async () => {
    const fixture = TestBed.createComponent(ActivityHistory);
    historyCall(0).flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role=alert]')?.textContent).toContain(
      "Impossible de charger l'historique",
    );

    element.querySelector<HTMLButtonElement>('button')?.click();
    historyCall(0).flush(aPage([LOGIN], 0, true));
    await fixture.whenStable();

    expect(rows(element)).toHaveLength(1);
    expect(element.querySelector('[role=alert]')).toBeNull();
  });
});

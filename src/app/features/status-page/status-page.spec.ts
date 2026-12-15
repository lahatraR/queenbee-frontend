import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SessionStore } from '../../core/auth/session.store';
import { aUser } from '../../testing/users';
import { StatusPage } from './status-page';

describe('StatusPage', () => {
  async function render(signedIn: boolean) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    if (signedIn) TestBed.inject(SessionStore).open(aUser(), 'jwt');
    const fixture = TestBed.createComponent(StatusPage);
    fixture.componentRef.setInput('heading', 'Accès refusé');
    fixture.componentRef.setInput('message', "Cette page n'est pas disponible pour votre rôle.");
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the heading, the message and a way back home', async () => {
    const element = await render(true);

    expect(element.querySelector('h1')?.textContent).toBe('Accès refusé');
    expect(element.textContent).toContain("Cette page n'est pas disponible pour votre rôle.");
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/');
  });

  it('offers no home link to signed-out visitors', async () => {
    const element = await render(false);

    expect(element.querySelector('a')).toBeNull();
  });
});

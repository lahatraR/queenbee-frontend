import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { aUser } from '../../testing/users';
import { authGuard, guestGuard } from './auth.guards';
import { SessionStore } from './session.store';

describe('auth guards', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/ruches' } as RouterStateSnapshot;
  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() => guard(route, state)) as boolean | UrlTree;

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('sends visitors to the login screen, remembering the page', () => {
    expect(String(run(authGuard))).toBe('/connexion?returnUrl=%2Fruches');
  });

  it('lets signed-in users in, and keeps them away from the login screen', () => {
    TestBed.inject(SessionStore).open(aUser(), 'jwt');

    expect(run(authGuard)).toBe(true);
    expect(String(run(guestGuard))).toBe('/');
  });
});

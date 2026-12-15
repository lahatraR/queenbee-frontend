import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectFunction,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { aUser } from '../../testing/users';
import { authGuard, guestGuard, redirectToHome, roleGuard } from './auth.guards';
import { Role } from './role';
import { SessionStore } from './session.store';

describe('auth guards', () => {
  const route = {} as ActivatedRouteSnapshot;
  const at = (url: string) => ({ url }) as RouterStateSnapshot;
  const run = (guard: typeof authGuard, url = '/ruches') =>
    TestBed.runInInjectionContext(() => guard(route, at(url))) as boolean | UrlTree;
  const signIn = (role: Role) => TestBed.inject(SessionStore).open(aUser(role), 'jwt');

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('sends visitors to the login screen, remembering the page', () => {
    expect(String(run(authGuard))).toBe('/connexion?returnUrl=%2Fruches');
  });

  it('lets signed-in users in, and keeps them away from the login screen', () => {
    signIn('COORDINATEUR');

    expect(run(authGuard)).toBe(true);
    expect(String(run(guestGuard))).toBe('/');
  });

  it('opens a page that is in the role menu', () => {
    signIn('COORDINATEUR');

    expect(run(roleGuard, '/recoltes')).toBe(true);
  });

  it('refuses a page of another role', () => {
    signIn('COORDINATEUR');

    expect(String(run(roleGuard, '/admin/utilisateurs'))).toBe('/acces-refuse');
  });

  it.each<[Role, string]>([
    ['COORDINATEUR', '/mon-site'],
    ['GESTIONNAIRE', '/tableau-de-bord'],
    ['APICULTEUR', '/acces-refuse'],
  ])('sends %s to %s from "/"', (role, expected) => {
    signIn(role);

    const redirect = TestBed.runInInjectionContext(() =>
      (redirectToHome as RedirectFunction)({} as Parameters<RedirectFunction>[0]),
    );
    expect(redirect).toBe(expected);
  });
});

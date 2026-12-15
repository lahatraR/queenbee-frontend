import { inject } from '@angular/core';
import { CanActivateFn, RedirectFunction, Router } from '@angular/router';
import { canOpen, homePathFor } from '../layout/navigation';
import { SessionStore } from './session.store';

export const FORBIDDEN_PATH = '/acces-refuse';

/** Protected pages: without a session, go to the login screen and come back afterwards. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(SessionStore).isSignedIn()) {
    return true;
  }
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { returnUrl: state.url } });
};

/** Login screen: a signed-in user goes straight to the app. */
export const guestGuard: CanActivateFn = () =>
  inject(SessionStore).isSignedIn() ? inject(Router).createUrlTree(['/']) : true;

/** Business pages: only for the roles that have the page in their menu. */
export const roleGuard: CanActivateFn = (_route, state) => {
  const role = inject(SessionStore).role();
  return role && canOpen(role, state.url) ? true : inject(Router).parseUrl(FORBIDDEN_PATH);
};

/** "/" opens the first page of the role's menu. */
export const redirectToHome: RedirectFunction = () => {
  const role = inject(SessionStore).role();
  return (role && homePathFor(role)) ?? FORBIDDEN_PATH;
};

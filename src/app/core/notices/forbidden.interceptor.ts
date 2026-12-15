import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NoticeStore } from './notice.store';

export const FORBIDDEN_MESSAGE =
  "Vous n'avez pas les droits pour cette action. Si vous en avez besoin, contactez votre administrateur.";

/**
 * The API refused an action (403): tell the user instead of failing silently.
 * Login errors are left to the login screen, which explains them itself.
 */
export const forbiddenInterceptor: HttpInterceptorFn = (request, next) => {
  const notices = inject(NoticeStore);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 403 &&
        !request.url.startsWith('/api/v1/auth/')
      ) {
        notices.show(FORBIDDEN_MESSAGE);
      }
      return throwError(() => error);
    }),
  );
};

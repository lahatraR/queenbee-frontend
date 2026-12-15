import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AuthService } from './core/auth/auth.service';
import { APP_LOCALE } from './core/i18n/locale';
import { forbiddenInterceptor } from './core/notices/forbidden.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, forbiddenInterceptor])),
    // After a reload, the refresh cookie restores the session before the first route runs.
    provideAppInitializer(() => inject(AuthService).restoreSession()),
    // Dates, numbers and currencies are formatted the French way.
    { provide: LOCALE_ID, useValue: APP_LOCALE },
  ],
};

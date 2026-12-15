import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

/** The app speaks French: dates, numbers and currencies use this locale. */
export const APP_LOCALE = 'fr-FR';

registerLocaleData(localeFr, APP_LOCALE);

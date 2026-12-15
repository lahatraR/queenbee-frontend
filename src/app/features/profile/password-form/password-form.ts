import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { toApiError } from '../../../core/api/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { Button } from '../../../shared/ui/button/button';
import { Icon } from '../../../shared/ui/icon/icon';
import { ProfileApi } from '../profile.api';
import { passwordChangeErrorMessage } from './password-errors';

/** Same bounds as the API: bcrypt reads at most 72 bytes. */
const MIN_LENGTH = 8;
const MAX_LENGTH = 72;

function passwordsCheck(group: AbstractControl): ValidationErrors | null {
  const { actuel, nouveau, confirmation } = group.value as Record<string, string>;
  const errors: ValidationErrors = {};
  if (confirmation && nouveau !== confirmation) errors['mismatch'] = true;
  if (nouveau && nouveau === actuel) errors['unchanged'] = true;
  return Object.keys(errors).length ? errors : null;
}

/**
 * Asks for the current password, then the new one twice. On success the API closes
 * every session, so the user is sent back to the login screen.
 */
@Component({
  selector: 'qb-password-form',
  imports: [ReactiveFormsModule, Button, Icon],
  templateUrl: './password-form.html',
})
export class PasswordForm {
  private readonly api = inject(ProfileApi);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly minLength = MIN_LENGTH;
  protected readonly pending = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      actuel: ['', Validators.required],
      nouveau: [
        '',
        [Validators.required, Validators.minLength(MIN_LENGTH), Validators.maxLength(MAX_LENGTH)],
      ],
      confirmation: ['', Validators.required],
    },
    { validators: passwordsCheck },
  );

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { actuel, nouveau } = this.form.getRawValue();
    this.pending.set(true);
    this.error.set(null);
    this.api.changePassword(actuel, nouveau).subscribe({
      next: () => this.signOut('mot-de-passe-modifie'),
      error: (error: unknown) => {
        const apiError = toApiError(error);
        // The fifth wrong password locks the account and closes its sessions.
        if (apiError.code === 'account-locked') {
          this.signOut('compte-bloque');
          return;
        }
        this.pending.set(false);
        this.error.set(passwordChangeErrorMessage(apiError));
        this.form.controls.actuel.reset();
      },
    });
  }

  private signOut(raison: string): void {
    this.auth
      .logout()
      .subscribe(() => void this.router.navigate(['/connexion'], { queryParams: { raison } }));
  }
}

import { Component, effect, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SessionStore } from '../../../core/auth/session.store';
import { Button } from '../../../shared/ui/button/button';
import { Icon } from '../../../shared/ui/icon/icon';
import { ProfileApi } from '../profile.api';
import { UserProfile } from '../profile.models';

/** Digits, spaces and the usual separators, with an optional leading "+"; blank clears it. */
const PHONE_PATTERN = /^\s*$|^\+?[0-9 ().-]{6,30}$/;

/** First name, last name and phone number; e-mail and role are set by an administrator. */
@Component({
  selector: 'qb-identity-form',
  imports: [ReactiveFormsModule, Button, Icon],
  templateUrl: './identity-form.html',
})
export class IdentityForm {
  private readonly api = inject(ProfileApi);
  private readonly session = inject(SessionStore);

  readonly profile = input.required<UserProfile>();
  readonly saved = output<UserProfile>();

  protected readonly pending = signal(false);
  protected readonly result = signal<'saved' | 'failed' | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    prenom: ['', [Validators.required, Validators.maxLength(100)]],
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    telephone: ['', Validators.pattern(PHONE_PATTERN)],
  });

  constructor() {
    // Fill the form from the profile, and again after each save.
    effect(() => {
      const { prenom, nom, telephone } = this.profile();
      this.form.reset({ prenom, nom, telephone: telephone ?? '' });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { prenom, nom, telephone } = this.form.getRawValue();
    this.pending.set(true);
    this.result.set(null);
    this.api
      .update({
        prenom: prenom.trim(),
        nom: nom.trim(),
        telephone: telephone.trim() || null,
        // Not editable here (no language choice in the specification): sent back unchanged.
        langue: this.profile().langue,
      })
      .subscribe({
        next: (updated) => {
          this.pending.set(false);
          this.result.set('saved');
          this.session.updateUser({ prenom: updated.prenom, nom: updated.nom });
          this.saved.emit(updated);
        },
        error: () => {
          this.pending.set(false);
          this.result.set('failed');
        },
      });
  }
}

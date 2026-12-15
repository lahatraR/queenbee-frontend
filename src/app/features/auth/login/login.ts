import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { toApiError } from '../../../core/api/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { SessionStore } from '../../../core/auth/session.store';
import { Button } from '../../../shared/ui/button/button';
import { CodeInput } from '../../../shared/ui/code-input/code-input';
import { Icon } from '../../../shared/ui/icon/icon';
import { Logo } from '../../../shared/ui/logo/logo';
import { MOBILE_ONLY_MESSAGE, SIGN_OUT_REASONS, loginErrorMessage } from './login-errors';

/** Two-step sign-in: e-mail and password, then the TOTP code for MFA roles. */
@Component({
  selector: 'qb-login',
  imports: [ReactiveFormsModule, Button, CodeInput, Icon, Logo],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);

  /** Page to reopen after sign-in, from the ?returnUrl= query parameter. */
  readonly returnUrl = input<string>();
  /** Why the user was signed out, from the ?raison= query parameter. */
  readonly raison = input<string>();

  protected readonly signOutReason = computed(() => {
    const reason = this.raison();
    return reason ? (SIGN_OUT_REASONS[reason] ?? null) : null;
  });

  protected readonly step = signal<'password' | 'code'>('password');
  protected readonly pending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPassword = signal(false);
  protected readonly code = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  private readonly codeInput = viewChild(CodeInput);
  private mfaToken: string | null = null;

  protected submitPassword(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.start();
    this.auth.login(email.trim(), password).subscribe({
      next: (result) => {
        if (result.kind === 'mfa') {
          this.mfaToken = result.mfaToken;
          this.pending.set(false);
          this.step.set('code');
          setTimeout(() => this.codeInput()?.focus());
        } else {
          this.afterSignIn();
        }
      },
      error: (error: unknown) => this.fail(error, 'password'),
    });
  }

  protected submitCode(code = this.code()): void {
    if (!this.mfaToken || code.length !== 6 || this.pending()) {
      return;
    }
    this.start();
    this.auth.verifyMfa(this.mfaToken, code).subscribe({
      next: () => this.afterSignIn(),
      error: (error: unknown) => {
        this.fail(error, 'code');
        this.codeInput()?.clear();
      },
    });
  }

  protected backToPassword(): void {
    this.mfaToken = null;
    this.code.set('');
    this.error.set(null);
    this.step.set('password');
  }

  private afterSignIn(): void {
    if (this.session.role() === 'APICULTEUR') {
      this.auth.logout().subscribe(() => {
        this.backToPassword();
        this.pending.set(false);
        this.error.set(MOBILE_ONLY_MESSAGE);
      });
      return;
    }
    void this.router.navigateByUrl(this.safeReturnUrl());
  }

  /** Only same-app paths: never an external URL passed in the query string. */
  private safeReturnUrl(): string {
    const url = this.returnUrl();
    return url?.startsWith('/') && !url.startsWith('//') && !url.startsWith('/connexion')
      ? url
      : '/';
  }

  private start(): void {
    this.pending.set(true);
    this.error.set(null);
  }

  private fail(error: unknown, step: 'password' | 'code'): void {
    this.pending.set(false);
    this.error.set(loginErrorMessage(toApiError(error), step));
  }
}

import { Injectable, signal } from '@angular/core';

/** One message shown at the top of the app, e.g. when the API refuses an action. */
@Injectable({ providedIn: 'root' })
export class NoticeStore {
  private readonly current = signal<string | null>(null);

  readonly message = this.current.asReadonly();

  show(message: string): void {
    this.current.set(message);
  }

  dismiss(): void {
    this.current.set(null);
  }
}

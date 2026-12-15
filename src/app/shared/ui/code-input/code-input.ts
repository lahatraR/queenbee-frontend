import { Component, ElementRef, computed, input, model, output, viewChild } from '@angular/core';

const LENGTH = 6;

/**
 * Six-digit code field drawn as six boxes. It is a single real <input>
 * underneath, so pasting, SMS/one-time-code autofill and screen readers
 * work as usual.
 */
@Component({
  selector: 'qb-code-input',
  templateUrl: './code-input.html',
  styleUrl: './code-input.scss',
  host: { '[class.is-invalid]': 'invalid()' },
})
export class CodeInput {
  readonly value = model('');
  readonly label = input.required<string>();
  readonly invalid = input(false);
  readonly disabled = input(false);
  /** Emitted once all six digits are typed. */
  readonly completed = output<string>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  protected readonly boxes = computed(() =>
    Array.from({ length: LENGTH }, (_, index) => this.value()[index] ?? ''),
  );
  protected readonly activeIndex = computed(() => Math.min(this.value().length, LENGTH - 1));

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const digits = target.value.replace(/\D/g, '').slice(0, LENGTH);
    target.value = digits;
    this.value.set(digits);
    if (digits.length === LENGTH) {
      this.completed.emit(digits);
    }
  }

  focus(): void {
    this.field().nativeElement.focus();
  }

  clear(): void {
    this.value.set('');
    this.field().nativeElement.value = '';
    this.focus();
  }
}

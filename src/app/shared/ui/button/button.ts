import { Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'confirm';

/**
 * Brand guide buttons, at least 48px high:
 * primary = Miel, secondary = outline, danger = red, confirm = Canopée
 * (final validation only).
 */
@Component({
  selector: 'button[qb-button], a[qb-button]',
  template: '<ng-content />',
  host: { '[class]': '"qb-button--" + variant()' },
  styleUrl: './button.scss',
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
}

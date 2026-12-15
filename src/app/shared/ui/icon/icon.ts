import { Component, computed, input } from '@angular/core';
import { ICONS, IconName } from './icons';

/**
 * Inline Material Symbols Rounded icon. Decorative by default; give it a
 * `label` when the icon carries meaning on its own.
 */
@Component({
  selector: 'qb-icon',
  template: `
    <svg
      viewBox="0 -960 960 960"
      [attr.width]="size()"
      [attr.height]="size()"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label()"
      [attr.aria-hidden]="label() ? null : 'true'"
      focusable="false"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
    svg {
      fill: currentColor;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(24);
  readonly label = input<string>();

  protected readonly path = computed(() => ICONS[this.name()]);
}

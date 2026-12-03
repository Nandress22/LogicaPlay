import { Component, computed, input } from '@angular/core';

export type IconVariant = 'solid' | 'regular' | 'brands';

/**
 * Icono basado en Font Awesome 6.
 * Uso: <app-icon name="bolt" /> o <app-icon name="modulo.icono" [variant]="'solid'" />
 */
@Component({
  selector: 'app-icon',
  template: `<i [class]="clases()" aria-hidden="true"></i>`,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        vertical-align: -0.125em;
      }
    `,
  ],
})
export class Icon {
  readonly name = input.required<string>();
  readonly variant = input<IconVariant>('solid');

  readonly clases = computed(() => `fa-${this.variant()} fa-${this.name()}`);
}

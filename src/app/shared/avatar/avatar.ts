import { Component, computed, input } from '@angular/core';

const PALETA = [
  '#6c5ce7',
  '#0984e3',
  '#00b894',
  '#e17055',
  '#e84393',
  '#8e44ad',
  '#d63031',
  '#2d3436',
];

/**
 * Avatar con iniciales y color.
 * El campo `avatar` del usuario guarda ahora un color hexadecimal (ej. #6c5ce7).
 */
@Component({
  selector: 'app-avatar',
  template: `<span
    class="app-avatar"
    [class.sm]="size() === 'sm'"
    [class.lg]="size() === 'lg'"
    [style.background]="fondo()"
    >{{ iniciales() }}</span
  >`,
  styles: [
    `
      :host {
        display: inline-flex;
        flex: 0 0 auto;
      }

      .app-avatar {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: #fff;
        font-weight: 900;
        font-size: 0.95rem;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        border: 2px solid rgba(255, 255, 255, 0.7);
        box-shadow: 0 2px 8px rgba(31, 35, 64, 0.18);
        user-select: none;
      }

      .app-avatar.sm {
        width: 32px;
        height: 32px;
        font-size: 0.7rem;
        border-width: 1px;
      }

      .app-avatar.lg {
        width: 74px;
        height: 74px;
        font-size: 1.6rem;
        border-width: 3px;
      }
    `,
  ],
})
export class Avatar {
  readonly nombre = input<string>('');
  readonly color = input<string>('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly iniciales = computed(() => {
    const partes = this.nombre().trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2);
    return partes[0][0] + partes[partes.length - 1][0];
  });

  readonly fondo = computed(() => {
    const color = (this.color() || '').trim();
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) return color;

    let hash = 0;
    for (const caracter of this.nombre()) {
      hash = (hash * 31 + caracter.charCodeAt(0)) >>> 0;
    }
    return PALETA[hash % PALETA.length];
  });
}

import { Component, computed, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { PlatformService } from '../../core/services/platform.service';
import { RankingData } from '../../core/models';
import { Icon } from '../../shared/icon/icon';
import { Avatar } from '../../shared/avatar/avatar';

@Component({
  selector: 'app-leaderboard',
  imports: [Icon, Avatar],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  private platform = inject(PlatformService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly usuario = this.auth.usuario;
  readonly cargando = signal(true);
  readonly datos = signal<RankingData | null>(null);

  readonly podio = computed(() => (this.datos()?.ranking ?? []).slice(0, 3));
  readonly resto = computed(() => (this.datos()?.ranking ?? []).slice(3));

  ngOnInit(): void {
    this.platform.clasificacion().subscribe({
      next: (datos) => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar la clasificación.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  esYo(id: number): boolean {
    return this.usuario()?.id === id;
  }

  medallaIcono(posicion: number): string {
    if (posicion === 1) return 'trophy';
    if (posicion === 2) return 'medal';
    if (posicion === 3) return 'award';
    return 'hashtag';
  }

  nivelIcono(nivel: string | null): string {
    if (nivel === 'avanzado') return 'rocket';
    if (nivel === 'intermedio') return 'bolt';
    return 'seedling';
  }
}

import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PlatformService } from '../../core/services/platform.service';
import { DashboardData, RankingData } from '../../core/models';
import { Icon } from '../../shared/icon/icon';

interface PantallaRuta {
  numero: number;
  titulo: string;
  subtitulo: string;
  xp: number;
  estado: string;
  puntaje: number;
}

interface ModuloConPantallas {
  id: number;
  codigo: string;
  nombre: string;
  icono: string;
  color: string;
  pantallas: PantallaRuta[];
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private platform = inject(PlatformService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly usuario = this.auth.usuario;
  readonly cargando = signal(true);
  readonly datos = signal<DashboardData | null>(null);
  readonly modulos = signal<ModuloConPantallas[]>([]);
  readonly ranking = signal<RankingData | null>(null);

  ngOnInit(): void {
    forkJoin({
      dashboard: this.platform.dashboard(),
      modulos: this.platform.modulos(),
      ranking: this.platform.clasificacion(),
    }).subscribe({
      next: ({ dashboard, modulos, ranking }) => {
        this.datos.set(dashboard);
        this.modulos.set(modulos.modulos as ModuloConPantallas[]);
        this.ranking.set(ranking);
        this.auth.actualizarUsuario(dashboard.usuario);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar el dashboard.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  saludo(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    if (hora < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  progresoNivel(): number {
    const usuario = this.usuario();
    if (!usuario) return 0;
    const base = (usuario.nivel - 1) * 200;
    return Math.min(100, Math.max(0, Math.round(((usuario.xp - base) / 200) * 100)));
  }

  xpSiguienteNivel(): number {
    return (this.usuario()?.nivel ?? 1) * 200;
  }

  estadoNodo(pantalla: PantallaRuta): string {
    if (pantalla.estado === 'completado') return 'completed';
    if (pantalla.numero === this.datos()?.siguiente?.numero) return 'current';
    return 'locked';
  }

  iconoNodo(pantalla: PantallaRuta): string {
    const estado = this.estadoNodo(pantalla);
    if (estado === 'completed') return 'circle-check';
    if (estado === 'current') return 'play';
    return 'lock';
  }

  porcentajeModulo(modulo: ModuloConPantallas): number {
    const completadas = modulo.pantallas.filter((p) => p.estado === 'completado').length;
    return modulo.pantallas.length
      ? Math.round((completadas / modulo.pantallas.length) * 100)
      : 0;
  }

  completadasModulo(modulo: ModuloConPantallas): number {
    return modulo.pantallas.filter((p) => p.estado === 'completado').length;
  }

  maxActividad(): number {
    const datos = this.datos();
    if (!datos) return 1;
    return Math.max(1, ...datos.actividad.map((a) => a.xp));
  }

  alturaBarra(xp: number): number {
    return Math.max(8, Math.round((xp / this.maxActividad()) * 100));
  }

  diaSemana(fecha: string): string {
    const dia = new Date(`${fecha}T00:00:00`).toLocaleDateString('es-EC', {
      weekday: 'short',
    });
    return dia.replace('.', '');
  }

  insigniasObtenidas() {
    return (this.datos()?.insignias ?? []).filter((i) => i.obtenida).slice(0, 6);
  }

  puedePresentarFinal(): boolean {
    return (this.datos()?.stats.lecciones_completadas ?? 0) >= 18;
  }

  rutaSiguiente(): string {
    const siguiente = this.datos()?.siguiente;
    return siguiente ? `/app/leccion/${siguiente.numero}` : '/app/evaluacion-final';
  }
}

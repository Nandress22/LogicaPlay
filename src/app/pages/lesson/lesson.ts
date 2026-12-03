import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { FlowService } from '../../core/services/flow.service';
import { PlatformService } from '../../core/services/platform.service';
import { Pantalla, Reto, RetoResultado } from '../../core/models';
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
  selector: 'app-lesson',
  imports: [RouterLink, Icon],
  templateUrl: './lesson.html',
  styleUrl: './lesson.css',
})
export class Lesson {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platform = inject(PlatformService);
  private flow = inject(FlowService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly cargando = signal(true);
  readonly enviando = signal(false);
  readonly pantalla = signal<Pantalla | null>(null);
  readonly modulos = signal<ModuloConPantallas[]>([]);
  readonly resultado = signal<RetoResultado | null>(null);

  readonly seleccion = signal<number | null>(null);
  readonly ordenSeleccionado = signal<number[]>([]);
  readonly emparejado = signal<(number | null)[]>([]);
  readonly codigoRespuesta = signal('');

  readonly numero = signal(0);
  readonly reto = computed<Reto | null>(() => this.pantalla()?.retos?.[0] ?? null);

  ngOnInit(): void {
    const numero = Number(this.route.snapshot.paramMap.get('numero'));
    this.numero.set(numero);

    forkJoin({
      pantalla: this.platform.pantalla(numero),
      modulos: this.platform.modulos(),
    }).subscribe({
      next: ({ pantalla, modulos }) => {
        this.pantalla.set(pantalla);
        this.modulos.set(modulos.modulos as ModuloConPantallas[]);
        this.inicializarReto(pantalla);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar la lección.',
          'Cerrar',
          { duration: 4000 },
        );
        this.router.navigate(['/app/dashboard']);
      },
    });
  }

  private inicializarReto(pantalla: Pantalla): void {
    const reto = pantalla.retos?.[0];
    this.seleccion.set(null);
    this.ordenSeleccionado.set([]);
    this.codigoRespuesta.set('');
    this.resultado.set(null);

    if (reto?.tipo === 'emparejar') {
      const izquierda = reto.opciones?.izquierda?.length ?? 0;
      this.emparejado.set(Array(izquierda).fill(null));
    } else {
      this.emparejado.set([]);
    }
  }

  opciones(): string[] {
    const reto = this.reto();
    return Array.isArray(reto?.opciones) ? reto!.opciones : [];
  }

  opcionesEmparejar(): { izquierda: string[]; derecha: string[] } {
    const reto = this.reto();
    return {
      izquierda: reto?.opciones?.izquierda ?? [],
      derecha: reto?.opciones?.derecha ?? [],
    };
  }

  seleccionar(indice: number): void {
    if (this.resultado()) return;
    this.seleccion.set(indice);
  }

  agregarToken(indice: number): void {
    if (this.resultado() || this.ordenSeleccionado().includes(indice)) return;
    this.ordenSeleccionado.update((orden) => [...orden, indice]);
  }

  quitarToken(posicion: number): void {
    if (this.resultado()) return;
    this.ordenSeleccionado.update((orden) => orden.filter((_, indice) => indice !== posicion));
  }

  seleccionarPareja(indice: number, valor: string): void {
    if (this.resultado()) return;
    this.emparejado.update((parejas) => {
      const copia = [...parejas];
      copia[indice] = valor === '' ? null : Number(valor);
      return copia;
    });
  }

  actualizarCodigo(valor: string): void {
    this.codigoRespuesta.set(valor);
  }

  puedeEnviar(): boolean {
    const reto = this.reto();
    if (!reto || this.enviando() || this.resultado()) return false;

    if (reto.tipo === 'opcion_multiple' || reto.tipo === 'completar') {
      return this.seleccion() !== null;
    }
    if (reto.tipo === 'ordenar') {
      return this.ordenSeleccionado().length === this.opciones().length;
    }
    if (reto.tipo === 'emparejar') {
      return this.emparejado().length > 0 && this.emparejado().every((valor) => valor !== null);
    }
    if (reto.tipo === 'codigo') {
      return this.codigoRespuesta().trim().length > 0;
    }
    return false;
  }

  respuestaActual(): unknown {
    const reto = this.reto();
    if (!reto) return null;
    if (reto.tipo === 'opcion_multiple' || reto.tipo === 'completar') {
      return this.seleccion();
    }
    if (reto.tipo === 'ordenar') return this.ordenSeleccionado();
    if (reto.tipo === 'emparejar') return this.emparejado();
    return this.codigoRespuesta();
  }

  enviar(): void {
    if (!this.puedeEnviar()) return;

    this.enviando.set(true);
    this.platform.responderReto(this.numero(), this.respuestaActual()).subscribe({
      next: (resultado) => {
        this.enviando.set(false);
        this.resultado.set(resultado);

        const usuario = this.auth.usuario();
        if (usuario && resultado.xpTotal !== undefined && resultado.nivel !== undefined) {
          this.auth.actualizarUsuario({
            ...usuario,
            xp: resultado.xpTotal,
            nivel: resultado.nivel,
          });
        }

        if (resultado.correcta) {
          this.flow.guardarResultadoReto(this.numero(), resultado);
        }
      },
      error: (error) => {
        this.enviando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo comprobar tu respuesta.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  reintentar(): void {
    this.resultado.set(null);
    this.seleccion.set(null);
    this.ordenSeleccionado.set([]);
    this.codigoRespuesta.set('');
    this.inicializarReto(this.pantalla()!);
  }

  verRecompensa(): void {
    const resultado = this.resultado();
    if (!resultado) return;
    this.flow.guardarResultadoReto(this.numero(), resultado);
    this.router.navigate(['/app/feedback']);
  }

  textoConBlanco(): string {
    const reto = this.reto();
    if (!reto?.codigo) return '';
    const seleccion = this.seleccion();
    const texto =
      seleccion !== null && this.opciones()[seleccion] !== undefined
        ? this.opciones()[seleccion]
        : '___';
    return reto.codigo.replace('___', texto);
  }

  letra(indice: number): string {
    return String.fromCharCode(65 + indice);
  }

  claseOpcion(indice: number): string {
    const resultado = this.resultado();
    if (!resultado) return this.seleccion() === indice ? 'selected' : '';
    if (resultado.respuestaCorrecta === indice) return 'correct';
    if (this.seleccion() === indice && !resultado.correcta) return 'incorrect';
    return '';
  }

  moduloActual(): ModuloConPantallas | undefined {
    const modulo = this.pantalla()?.modulo;
    return this.modulos().find((m) => m.id === modulo?.id);
  }

  estadoPantalla(pantalla: PantallaRuta): string {
    if (pantalla.estado === 'completado') return 'done';
    if (pantalla.numero === this.numero()) return 'active';
    return '';
  }

  siguienteNumero(): number | null {
    return this.resultado()?.siguiente?.numero ?? null;
  }

  esCompletada(): boolean {
    return this.pantalla()?.estado === 'completado';
  }
}

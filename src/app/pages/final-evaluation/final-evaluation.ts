import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { PlatformService } from '../../core/services/platform.service';
import { Icon } from '../../shared/icon/icon';
import {
  Certificado,
  EvaluacionFinalResultado,
  PreguntaDiagnostico,
} from '../../core/models';

@Component({
  selector: 'app-final-evaluation',
  imports: [RouterLink, DatePipe, Icon],
  templateUrl: './final-evaluation.html',
  styleUrl: './final-evaluation.css',
})
export class FinalEvaluation {
  private platform = inject(PlatformService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly usuario = this.auth.usuario;
  readonly cargando = signal(true);
  readonly enviando = signal(false);
  readonly preguntas = signal<PreguntaDiagnostico[]>([]);
  readonly certificado = signal<Certificado | null>(null);
  readonly resultado = signal<EvaluacionFinalResultado | null>(null);
  readonly indice = signal(0);
  readonly respuestas = signal<Map<number, number>>(new Map());

  readonly preguntaActual = computed<PreguntaDiagnostico | null>(
    () => this.preguntas()[this.indice()] ?? null,
  );

  readonly respondidas = computed(() => this.respuestas().size);

  readonly aprobado = computed(
    () => Boolean(this.resultado()?.aprobado) || Boolean(this.certificado()),
  );

  ngOnInit(): void {
    this.platform.evaluacionFinal().subscribe({
      next: (data) => {
        this.preguntas.set(data.preguntas);
        this.certificado.set(data.certificado);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar la evaluación final.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  seleccionar(opcion: number): void {
    const pregunta = this.preguntaActual();
    if (!pregunta || this.enviando()) return;
    this.respuestas.update((mapa) => {
      const copia = new Map(mapa);
      copia.set(pregunta.id, opcion);
      return copia;
    });
  }

  estaSeleccionada(opcion: number): boolean {
    const pregunta = this.preguntaActual();
    return !!pregunta && this.respuestas().get(pregunta.id) === opcion;
  }

  responderPregunta(pregunta: PreguntaDiagnostico): boolean {
    return this.respuestas().has(pregunta.id);
  }

  irA(indice: number): void {
    this.indice.set(indice);
  }

  anterior(): void {
    this.indice.update((i) => Math.max(0, i - 1));
  }

  siguiente(): void {
    this.indice.update((i) => Math.min(this.preguntas().length - 1, i + 1));
  }

  puedeEnviar(): boolean {
    return this.preguntas().length > 0 && this.respondidas() === this.preguntas().length;
  }

  enviar(): void {
    if (!this.puedeEnviar() || this.enviando()) return;

    const respuestas = this.preguntas().map((pregunta) => ({
      preguntaId: pregunta.id,
      opcion: this.respuestas().get(pregunta.id)!,
    }));

    this.enviando.set(true);
    this.platform.enviarEvaluacionFinal(respuestas).subscribe({
      next: (resultado) => {
        this.enviando.set(false);
        this.resultado.set(resultado);

        if (resultado.certificado) {
          this.certificado.set(resultado.certificado);
        }

        const usuario = this.auth.usuario();
        if (usuario && resultado.xpTotal !== undefined && resultado.nivel !== undefined) {
          this.auth.actualizarUsuario({
            ...usuario,
            xp: resultado.xpTotal,
            nivel: resultado.nivel,
          });
        }

        if (resultado.aprobado) {
          this.snack.open('¡Felicidades! Obtuviste tu certificado.', 'Cerrar', {
            duration: 4500,
          });
        }
      },
      error: (error) => {
        this.enviando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo enviar la evaluación.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  reiniciar(): void {
    this.resultado.set(null);
    this.respuestas.set(new Map());
    this.indice.set(0);
    this.certificado.set(null);
    this.ngOnInit();
  }

  imprimir(): void {
    window.print();
  }

  letra(indice: number): string {
    return String.fromCharCode(65 + indice);
  }

  moduloNombre(modulo: number): string {
    const nombres: Record<number, string> = {
      1: 'Sintaxis',
      2: 'Condicionales',
      3: 'Ciclos',
      4: 'Angular',
    };
    return nombres[modulo] || 'Lógica';
  }
}

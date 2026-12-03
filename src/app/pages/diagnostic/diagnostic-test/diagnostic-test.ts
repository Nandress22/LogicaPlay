import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FlowService } from '../../../core/services/flow.service';
import { PlatformService } from '../../../core/services/platform.service';
import { DiagnosticoRespuesta, PreguntaDiagnostico } from '../../../core/models';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-diagnostic-test',
  imports: [RouterLink, Icon],
  templateUrl: './diagnostic-test.html',
  styleUrl: './diagnostic-test.css',
})
export class DiagnosticTest {
  private platform = inject(PlatformService);
  private flow = inject(FlowService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  readonly cargando = signal(true);
  readonly enviando = signal(false);
  readonly pregunta = signal<PreguntaDiagnostico | null>(null);
  readonly numero = signal(1);
  readonly total = signal(10);
  readonly seleccion = signal<number | null>(null);
  readonly respuesta = signal<DiagnosticoRespuesta | null>(null);

  private intentoId = 0;

  ngOnInit(): void {
    const id = this.flow.intentoId() ?? Number(sessionStorage.getItem('lp_intento'));
    if (!id) {
      this.router.navigate(['/diagnostico']);
      return;
    }

    this.intentoId = id;
    this.platform.estadoIntento(id).subscribe({
      next: (estado) => {
        this.cargando.set(false);
        if (estado.finalizado) {
          this.router.navigate(['/diagnostico/resultados'], { queryParams: { intento: id } });
          return;
        }
        if (!estado.pregunta) {
          this.router.navigate(['/diagnostico/resultados'], { queryParams: { intento: id } });
          return;
        }
        this.pregunta.set(estado.pregunta);
        this.numero.set(estado.numero);
        this.total.set(estado.total);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar el test diagnóstico.',
          'Cerrar',
          { duration: 4000 },
        );
        this.router.navigate(['/diagnostico']);
      },
    });
  }

  seleccionar(indice: number): void {
    if (this.respuesta()) return;
    this.seleccion.set(indice);
  }

  responder(): void {
    const pregunta = this.pregunta();
    const opcion = this.seleccion();
    if (!pregunta || opcion === null || this.respuesta() || this.enviando()) return;

    this.enviando.set(true);
    this.platform.responderDiagnostico(this.intentoId, pregunta.id, opcion).subscribe({
      next: (respuesta) => {
        this.enviando.set(false);
        this.respuesta.set(respuesta);
        this.flow.guardarRespuesta(respuesta);
      },
      error: (error) => {
        this.enviando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo registrar tu respuesta.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  continuar(): void {
    const respuesta = this.respuesta();
    if (!respuesta) return;

    if (respuesta.finalizado) {
      this.router.navigate(['/diagnostico/resultados'], {
        queryParams: { intento: this.intentoId },
      });
      return;
    }

    if (respuesta.siguiente) {
      this.pregunta.set(respuesta.siguiente);
      this.numero.set(respuesta.numero);
      this.seleccion.set(null);
      this.respuesta.set(null);
    }
  }

  letra(indice: number): string {
    return String.fromCharCode(65 + indice);
  }

  moduloNombre(modulo: number): string {
    const nombres: Record<number, string> = {
      1: 'Sintaxis y lógica',
      2: 'Condicionales',
      3: 'Ciclos y colecciones',
      4: 'Componentes Angular',
    };
    return nombres[modulo] || 'Lógica';
  }

  claseOpcion(indice: number): string {
    const respuesta = this.respuesta();
    if (!respuesta) {
      return this.seleccion() === indice ? 'selected' : '';
    }
    if (respuesta.respuestaCorrecta === indice) return 'correct';
    if (this.seleccion() === indice && !respuesta.correcta) return 'incorrect';
    return '';
  }

  progreso(): number {
    return Math.round(((this.numero() - 1) / this.total()) * 100);
  }
}

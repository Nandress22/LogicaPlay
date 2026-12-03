import { Injectable, signal } from '@angular/core';
import { DiagnosticoRespuesta, RetoResultado } from '../models';

const INTENTO_KEY = 'lp_intento';

@Injectable({ providedIn: 'root' })
export class FlowService {
  readonly intentoId = signal<number | null>(this.leerIntento());
  readonly ultimaRespuesta = signal<DiagnosticoRespuesta | null>(null);
  readonly ultimoReto = signal<RetoResultado | null>(null);
  readonly pantallaReto = signal<number | null>(null);

  guardarIntento(id: number): void {
    this.intentoId.set(id);
    sessionStorage.setItem(INTENTO_KEY, String(id));
  }

  limpiarIntento(): void {
    this.intentoId.set(null);
    sessionStorage.removeItem(INTENTO_KEY);
  }

  guardarRespuesta(respuesta: DiagnosticoRespuesta): void {
    this.ultimaRespuesta.set(respuesta);
  }

  guardarResultadoReto(numeroPantalla: number, resultado: RetoResultado): void {
    this.ultimoReto.set(resultado);
    this.pantallaReto.set(numeroPantalla);
  }

  private leerIntento(): number | null {
    const guardado = sessionStorage.getItem(INTENTO_KEY);
    return guardado ? Number(guardado) : null;
  }
}

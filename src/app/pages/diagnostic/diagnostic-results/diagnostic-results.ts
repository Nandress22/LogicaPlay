import { Component, inject, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FlowService } from '../../../core/services/flow.service';
import { PlatformService } from '../../../core/services/platform.service';
import { DiagnosticoResultado } from '../../../core/models';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-diagnostic-results',
  imports: [RouterLink, TitleCasePipe, Icon],
  templateUrl: './diagnostic-results.html',
  styleUrl: './diagnostic-results.css',
})
export class DiagnosticResults {
  private platform = inject(PlatformService);
  private flow = inject(FlowService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  readonly cargando = signal(true);
  readonly resultado = signal<DiagnosticoResultado | null>(null);

  ngOnInit(): void {
    const query = Number(this.route.snapshot.queryParamMap.get('intento'));
    const id = query || this.flow.intentoId();

    if (!id) {
      this.router.navigate(['/diagnostico']);
      return;
    }

    this.platform.resultadoDiagnostico(id).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        this.resultado.set(respuesta.resultado);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar el resultado del diagnóstico.',
          'Cerrar',
          { duration: 4000 },
        );
        this.router.navigate(['/diagnostico']);
      },
    });
  }

  nivelIcono(nivel: string | undefined): string {
    if (nivel === 'avanzado') return 'rocket';
    if (nivel === 'intermedio') return 'bolt';
    return 'seedling';
  }

  nivelColor(nivel: string | undefined): string {
    if (nivel === 'avanzado') return '#00b894';
    if (nivel === 'intermedio') return '#0984e3';
    return '#f39c12';
  }

  moduloNombre(modulo: number): string {
    const nombres: Record<number, string> = {
      1: 'Sintaxis y lógica',
      2: 'Condicionales',
      3: 'Ciclos y colecciones',
      4: 'Componentes Angular',
    };
    return nombres[modulo] || `Módulo ${modulo}`;
  }

  anchoModulo(total: number, aciertos: number): number {
    return total ? Math.round((aciertos / total) * 100) : 0;
  }
}

import { Component, inject, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { FlowService } from '../../../core/services/flow.service';
import { PlatformService } from '../../../core/services/platform.service';
import { DiagnosticoResultado } from '../../../core/models';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-diagnostic-intro',
  imports: [RouterLink, TitleCasePipe, Icon],
  templateUrl: './diagnostic-intro.html',
  styleUrl: './diagnostic-intro.css',
})
export class DiagnosticIntro {
  private platform = inject(PlatformService);
  private flow = inject(FlowService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  readonly usuario = this.auth.usuario;
  readonly cargando = signal(false);
  readonly resultado = signal<DiagnosticoResultado | null>(null);

  ngOnInit(): void {
    this.platform.estadoDiagnostico().subscribe({
      next: (respuesta) => this.resultado.set(respuesta.resultado),
      error: () => {},
    });
  }

  iniciar(reiniciar = false): void {
    this.cargando.set(true);
    this.platform.iniciarDiagnostico(reiniciar).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        this.flow.guardarIntento(respuesta.intentoId);
        if (respuesta.finalizado) {
          this.router.navigate(['/diagnostico/resultados'], {
            queryParams: { intento: respuesta.intentoId },
          });
          return;
        }
        this.router.navigate(['/diagnostico/test']);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo iniciar el diagnóstico.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  nivelIcono(nivel: string | null | undefined): string {
    if (nivel === 'avanzado') return 'rocket';
    if (nivel === 'intermedio') return 'bolt';
    return 'seedling';
  }
}

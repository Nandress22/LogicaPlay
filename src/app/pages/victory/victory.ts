import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FlowService } from '../../core/services/flow.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-victory',
  imports: [RouterLink, Icon],
  templateUrl: './victory.html',
  styleUrl: './victory.css',
})
export class Victory {
  private flow = inject(FlowService);

  readonly resultado = this.flow.ultimoReto;
  readonly numero = this.flow.pantallaReto;

  readonly confetti = Array.from({ length: 22 }, (_, indice) => ({
    left: (indice * 4.6 + 3) % 100,
    delay: (indice % 8) * 0.35,
    color: ['#ffd66b', '#00b894', '#fd79a8', '#8b7bff', '#ff6b6b'][indice % 5],
  }));

  rutaSiguiente(): string {
    const siguiente = this.resultado()?.siguiente?.numero;
    return siguiente ? `/app/leccion/${siguiente}` : '/app/evaluacion-final';
  }

  textoBotonSiguiente(): string {
    return this.resultado()?.siguiente ? 'Siguiente nivel' : 'Ir a la evaluación final';
  }
}

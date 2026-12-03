import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FlowService } from '../../core/services/flow.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-feedback',
  imports: [RouterLink, Icon],
  templateUrl: './feedback.html',
  styleUrl: './feedback.css',
})
export class Feedback {
  private flow = inject(FlowService);

  readonly resultado = this.flow.ultimoReto;
  readonly numero = this.flow.pantallaReto;

  rutaSiguiente(): string {
    const siguiente = this.resultado()?.siguiente?.numero;
    return siguiente ? `/app/leccion/${siguiente}` : '/app/evaluacion-final';
  }

  rutaReintentar(): string {
    return this.numero() ? `/app/leccion/${this.numero()}` : '/app/dashboard';
  }

  rutaVictoria(): string {
    return this.numero() ? `/app/victoria/${this.numero()}` : '/app/dashboard';
  }
}

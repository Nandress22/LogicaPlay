import { Component, computed, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PlatformService } from '../../core/services/platform.service';
import { Icon } from '../../shared/icon/icon';

interface Termino {
  id: number;
  termino: string;
  definicion: string;
  ejemplo: string;
  categoria: string;
}

@Component({
  selector: 'app-glossary',
  imports: [Icon],
  templateUrl: './glossary.html',
  styleUrl: './glossary.css',
})
export class Glossary {
  private platform = inject(PlatformService);
  private snack = inject(MatSnackBar);

  readonly cargando = signal(true);
  readonly terminos = signal<Termino[]>([]);
  readonly categorias = signal<string[]>([]);
  readonly buscar = signal('');
  readonly categoria = signal('');

  readonly filtrados = computed(() => {
    const texto = this.buscar().toLowerCase().trim();
    const categoria = this.categoria();
    return this.terminos().filter((termino) => {
      const coincideCategoria = !categoria || termino.categoria === categoria;
      const coincideTexto =
        !texto ||
        termino.termino.toLowerCase().includes(texto) ||
        termino.definicion.toLowerCase().includes(texto) ||
        (termino.ejemplo ?? '').toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  });

  ngOnInit(): void {
    this.platform.glosario().subscribe({
      next: (data) => {
        this.terminos.set(data.terminos);
        this.categorias.set(data.categorias);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar el glosario.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  actualizarBusqueda(valor: string): void {
    this.buscar.set(valor);
  }

  seleccionarCategoria(categoria: string): void {
    this.categoria.set(this.categoria() === categoria ? '' : categoria);
  }
}

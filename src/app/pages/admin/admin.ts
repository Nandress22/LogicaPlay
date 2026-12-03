import { Component, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PlatformService } from '../../core/services/platform.service';
import { Icon } from '../../shared/icon/icon';
import { Avatar } from '../../shared/avatar/avatar';

@Component({
  selector: 'app-admin',
  imports: [Icon, Avatar],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private platform = inject(PlatformService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly usuario = this.auth.usuario;
  readonly cargando = signal(true);
  readonly resumen = signal<any>(null);
  readonly usuarios = signal<any[]>([]);

  ngOnInit(): void {
    forkJoin({
      resumen: this.platform.adminResumen(),
      usuarios: this.platform.adminUsuarios(),
    }).subscribe({
      next: ({ resumen, usuarios }) => {
        this.resumen.set(resumen);
        this.usuarios.set(usuarios.usuarios);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar la administración.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  cambiarRol(usuario: any, rol: string): void {
    if (usuario.rol === rol) return;

    this.platform.cambiarRol(usuario.id, rol).subscribe({
      next: () => {
        usuario.rol = rol;
        this.snack.open(`Rol actualizado para ${usuario.nombre}.`, 'Cerrar', { duration: 3000 });
      },
      error: (error) => {
        this.snack.open(
          error?.error?.message || 'No se pudo cambiar el rol.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  esYo(id: number): boolean {
    return this.usuario()?.id === id;
  }
}

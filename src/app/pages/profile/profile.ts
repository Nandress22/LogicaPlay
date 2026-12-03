import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { PlatformService } from '../../core/services/platform.service';
import { PerfilData } from '../../core/models';
import { Icon } from '../../shared/icon/icon';
import { Avatar } from '../../shared/avatar/avatar';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, DatePipe, Icon, Avatar],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private platform = inject(PlatformService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly perfil = signal<PerfilData | null>(null);
  readonly nombre = signal('');
  readonly avatar = signal('#6c5ce7');

  readonly avatares = [
    '#6c5ce7',
    '#0984e3',
    '#00b894',
    '#e17055',
    '#e84393',
    '#8e44ad',
    '#d63031',
    '#2d3436',
    '#fdcb6e',
    '#00cec9',
    '#e67e22',
    '#636e72',
  ];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.platform.perfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.nombre.set(perfil.usuario.nombre);
        this.avatar.set(perfil.usuario.avatar);
        this.auth.actualizarUsuario(perfil.usuario);
        this.cargando.set(false);
      },
      error: (error) => {
        this.cargando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo cargar tu perfil.',
          'Cerrar',
          { duration: 4000 },
        );
      },
    });
  }

  guardar(): void {
    if (this.nombre().trim().length < 2) {
      this.snack.open('El nombre debe tener al menos 2 caracteres.', 'Cerrar', {
        duration: 3500,
      });
      return;
    }

    this.guardando.set(true);
    this.auth.actualizarPerfil(this.nombre().trim(), this.avatar()).subscribe({
      next: ({ usuario }) => {
        this.guardando.set(false);
        this.perfil.update((perfil) => (perfil ? { ...perfil, usuario } : perfil));
        this.snack.open('Perfil actualizado correctamente.', 'Cerrar', { duration: 3000 });
      },
      error: (error) => {
        this.guardando.set(false);
        this.snack.open(
          error?.error?.message || 'No se pudo actualizar el perfil.',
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

  insigniasObtenidas(): number {
    return (this.perfil()?.insignias ?? []).filter((i) => i.obtenida).length;
  }
}

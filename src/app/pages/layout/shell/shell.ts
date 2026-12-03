import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Avatar } from '../../../shared/avatar/avatar';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Avatar, Icon],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  private auth = inject(AuthService);

  readonly usuario = this.auth.usuario;
  readonly esAdmin = this.auth.esAdmin;
  readonly menuAbierto = signal(false);

  toggleMenu(): void {
    this.menuAbierto.set(!this.menuAbierto());
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  cerrarSesion(): void {
    this.auth.logout();
  }

  progresoNivel(): number {
    const usuario = this.usuario();
    if (!usuario) return 0;
    const base = (usuario.nivel - 1) * 200;
    return Math.min(100, Math.max(0, Math.round(((usuario.xp - base) / 200) * 100)));
  }

  xpSiguienteNivel(): number {
    const usuario = this.usuario();
    return usuario ? usuario.nivel * 200 : 200;
  }
}

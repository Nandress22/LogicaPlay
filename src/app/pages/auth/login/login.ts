import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AuthResponse } from '../../../core/models';
import { MATERIAL_UI } from '../../../shared/material/material-ui';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MATERIAL_UI, Icon],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snack = inject(MatSnackBar);

  readonly modo = signal<'login' | 'registro'>('login');
  readonly cargando = signal(false);
  readonly hidePassword = signal(true);

  readonly loginForm = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly registroForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(6)]],
    confirmar: ['', [Validators.required]],
  });

  cambiarModo(modo: 'login' | 'registro'): void {
    this.modo.set(modo);
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    const { correo, contrasena } = this.loginForm.getRawValue();

    this.auth.login(correo, contrasena).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destino =
          respuesta.usuario.rol === 'admin'
            ? '/app/admin'
            : respuesta.usuario.diagnostico_nivel
              ? '/app/dashboard'
              : '/diagnostico';
        this.router.navigateByUrl(returnUrl || destino);
      },
      error: (error) => {
        this.cargando.set(false);
        this.mostrarError(error);
      },
    });
  }

  registro(): void {
    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    const { nombre, correo, contrasena, confirmar } = this.registroForm.getRawValue();
    if (contrasena !== confirmar) {
      this.snack.open('Las contraseñas no coinciden.', 'Cerrar', { duration: 4000 });
      return;
    }

    this.cargando.set(true);
    this.auth.registro(nombre, correo, contrasena).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/diagnostico']);
      },
      error: (error) => {
        this.cargando.set(false);
        this.mostrarError(error);
      },
    });
  }

  usarDemo(): void {
    this.loginForm.setValue({ correo: 'demo@logicaplay.com', contrasena: 'Demo1234' });
    this.modo.set('login');
  }

  private mostrarError(error: any): void {
    this.snack.open(
      error?.error?.message || 'No se pudo completar la operación. Inténtalo de nuevo.',
      'Cerrar',
      { duration: 4500 },
    );
  }
}

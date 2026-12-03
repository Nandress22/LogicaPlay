import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, PerfilData, Usuario } from '../models';

const TOKEN_KEY = 'lp_token';
const USER_KEY = 'lp_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _usuario = signal<Usuario | null>(this.leerUsuario());
  readonly usuario = this._usuario.asReadonly();
  readonly autenticado = computed(() => Boolean(this._usuario()));
  readonly esAdmin = computed(() => this._usuario()?.rol === 'admin');

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(correo: string, contrasena: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, { correo, contrasena })
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  registro(nombre: string, correo: string, contrasena: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/registro`, { nombre, correo, contrasena })
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  cargarPerfil(): Observable<PerfilData> {
    return this.http
      .get<PerfilData>(`${environment.apiUrl}/auth/perfil`)
      .pipe(tap((data) => this.actualizarUsuario(data.usuario)));
  }

  actualizarPerfil(nombre: string, avatar: string): Observable<{ usuario: Usuario }> {
    return this.http
      .put<{ usuario: Usuario }>(`${environment.apiUrl}/auth/perfil`, { nombre, avatar })
      .pipe(tap((data) => this.actualizarUsuario(data.usuario)));
  }

  actualizarUsuario(usuario: Usuario): void {
    this._usuario.set(usuario);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }

  private guardarSesion(respuesta: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, respuesta.token);
    this.actualizarUsuario(respuesta.usuario);
  }

  private leerUsuario(): Usuario | null {
    try {
      const guardado = localStorage.getItem(USER_KEY);
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  }
}

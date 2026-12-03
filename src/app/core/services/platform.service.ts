import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DashboardData,
  DiagnosticoInicio,
  DiagnosticoRespuesta,
  DiagnosticoResultado,
  EvaluacionFinalData,
  EvaluacionFinalResultado,
  GlosarioData,
  Pantalla,
  PerfilData,
  RankingData,
  RetoResultado,
} from '../models';

@Injectable({ providedIn: 'root' })
export class PlatformService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  dashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.api}/dashboard`);
  }

  modulos(): Observable<{ modulos: any[] }> {
    return this.http.get<{ modulos: any[] }>(`${this.api}/modulos`);
  }

  pantalla(numero: number): Observable<Pantalla> {
    return this.http.get<Pantalla>(`${this.api}/pantallas/${numero}`);
  }

  responderReto(numero: number, respuesta: unknown): Observable<RetoResultado> {
    return this.http.post<RetoResultado>(`${this.api}/pantallas/${numero}/responder`, {
      respuesta,
    });
  }

  glosario(buscar = '', categoria = ''): Observable<GlosarioData> {
    const params = new HttpParams().set('buscar', buscar).set('categoria', categoria);
    return this.http.get<GlosarioData>(`${this.api}/glosario`, { params });
  }

  clasificacion(): Observable<RankingData> {
    return this.http.get<RankingData>(`${this.api}/clasificacion`);
  }

  perfil(): Observable<PerfilData> {
    return this.http.get<PerfilData>(`${this.api}/auth/perfil`);
  }

  // ---------------- Diagnóstico adaptativo ----------------
  iniciarDiagnostico(reiniciar = false): Observable<DiagnosticoInicio> {
    return this.http.post<DiagnosticoInicio>(`${this.api}/diagnostico/iniciar`, { reiniciar });
  }

  estadoIntento(intentoId: number): Observable<DiagnosticoInicio> {
    return this.http.get<DiagnosticoInicio>(`${this.api}/diagnostico/intento/${intentoId}`);
  }

  responderDiagnostico(
    intentoId: number,
    preguntaId: number,
    opcion: number,
  ): Observable<DiagnosticoRespuesta> {
    return this.http.post<DiagnosticoRespuesta>(`${this.api}/diagnostico/responder`, {
      intentoId,
      preguntaId,
      opcion,
    });
  }

  resultadoDiagnostico(intentoId: number): Observable<{ resultado: DiagnosticoResultado }> {
    return this.http.get<{ resultado: DiagnosticoResultado }>(
      `${this.api}/diagnostico/resultado/${intentoId}`,
    );
  }

  estadoDiagnostico(): Observable<{ resultado: DiagnosticoResultado | null }> {
    return this.http.get<{ resultado: DiagnosticoResultado | null }>(
      `${this.api}/diagnostico/estado`,
    );
  }

  // ---------------- Evaluación final ----------------
  evaluacionFinal(): Observable<EvaluacionFinalData> {
    return this.http.get<EvaluacionFinalData>(`${this.api}/evaluacion-final`);
  }

  enviarEvaluacionFinal(
    respuestas: { preguntaId: number; opcion: number }[],
  ): Observable<EvaluacionFinalResultado> {
    return this.http.post<EvaluacionFinalResultado>(`${this.api}/evaluacion-final`, {
      respuestas,
    });
  }

  verificarCertificado(codigo: string): Observable<any> {
    return this.http.get(`${this.api}/certificados/verificar/${codigo}`);
  }

  // ---------------- Administración ----------------
  adminResumen(): Observable<any> {
    return this.http.get(`${this.api}/admin/resumen`);
  }

  adminUsuarios(): Observable<{ usuarios: any[] }> {
    return this.http.get<{ usuarios: any[] }>(`${this.api}/admin/usuarios`);
  }

  cambiarRol(usuarioId: number, rol: string): Observable<any> {
    return this.http.patch(`${this.api}/admin/usuarios/${usuarioId}/rol`, { rol });
  }
}

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'estudiante' | 'admin';
  avatar: string;
  xp: number;
  nivel: number;
  racha: number;
  diagnostico_nivel: 'principiante' | 'intermedio' | 'avanzado' | null;
  habilidad: number;
  creado_en: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
  insigniasNuevas?: Insignia[];
}

export interface Insignia {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  icono: string;
  criterio?: string;
  obtenida?: boolean;
  obtenida_en?: string;
}

export interface PreguntaDiagnostico {
  id: number;
  modulo: number;
  dificultad: number;
  habilidad: string;
  enunciado: string;
  opciones: string[];
}

export interface DiagnosticoInicio {
  finalizado: boolean;
  intentoId: number;
  pregunta: PreguntaDiagnostico;
  numero: number;
  total: number;
  habilidad: number;
}

export interface DiagnosticoResultado {
  intentoId: number;
  aciertos: number;
  total: number;
  puntaje: number;
  habilidad: number;
  nivel: 'principiante' | 'intermedio' | 'avanzado';
  recomendacion: string;
  porModulo: { modulo: number; total: number; aciertos: number }[];
  finalizado: boolean;
}

export interface DiagnosticoRespuesta {
  correcta: boolean;
  respuestaCorrecta?: number;
  explicacion: string;
  finalizado: boolean;
  siguiente?: PreguntaDiagnostico;
  numero: number;
  total: number;
  habilidad?: number;
  resultado?: DiagnosticoResultado;
}

export interface Reto {
  id: number;
  tipo: 'opcion_multiple' | 'completar' | 'ordenar' | 'emparejar' | 'codigo';
  enunciado: string;
  codigo?: string;
  opciones: any;
  dificultad: number;
  xp: number;
  orden: number;
}

export interface Pantalla {
  numero: number;
  titulo: string;
  subtitulo: string;
  tipo: string;
  contenido: {
    descripcion?: string;
    objetivo?: string;
    teoria?: string;
    ejemplo?: string;
    tips?: string[];
    reglas?: string[];
    duracion?: string;
    aprobar?: number;
  };
  xp: number;
  modulo: {
    id: number;
    codigo: string;
    nombre: string;
    icono: string;
    color: string;
  } | null;
  retos: Reto[];
  estado: 'pendiente' | 'en_progreso' | 'completado';
  puntaje: number;
  intentos: number;
  bloqueada: boolean;
  motivo: string;
}

export interface SiguientePantalla {
  numero: number;
  titulo: string;
  subtitulo: string;
  tipo: string;
  xp: number;
}

export interface RetoResultado {
  correcta: boolean;
  respuestaCorrecta?: number | number[];
  explicacion: string;
  puntaje: number;
  aprobado: boolean;
  xpGanado: number;
  xpTotal?: number;
  nivel?: number;
  insigniasNuevas?: Insignia[];
  siguiente?: SiguientePantalla | null;
}

export interface ModuloProgreso {
  id: number;
  codigo: string;
  nombre: string;
  icono: string;
  color: string;
  total: number;
  completadas: number;
  porcentaje: number;
}

export interface DashboardData {
  usuario: Usuario;
  stats: {
    xp: number;
    nivel: number;
    racha: number;
    lecciones_completadas: number;
    total_lecciones: number;
    porcentaje: number;
    insignias: number;
    posicion: number;
    certificado: Certificado | null;
  };
  modulos: ModuloProgreso[];
  siguiente: SiguientePantalla | null;
  insignias: Insignia[];
  actividad: { fecha: string; xp: number }[];
}

export interface PerfilData {
  usuario: Usuario;
  insignias: Insignia[];
  estadisticas: {
    lecciones_completadas: number;
    pantallas_completadas: number;
    xp_progreso: number;
    total_lecciones: number;
    posicion: number;
  };
}

export interface GlosarioData {
  terminos: {
    id: number;
    termino: string;
    definicion: string;
    ejemplo: string;
    categoria: string;
  }[];
  categorias: string[];
}

export interface RankingData {
  ranking: {
    id: number;
    nombre: string;
    avatar: string;
    xp: number;
    nivel: number;
    racha: number;
    diagnostico_nivel: string | null;
    posicion: number;
  }[];
  posicion: number;
}

export interface Certificado {
  codigo: string;
  puntaje: number;
  emitido_en: string;
}

export interface EvaluacionFinalData {
  preguntas: PreguntaDiagnostico[];
  certificado: Certificado | null;
}

export interface EvaluacionFinalResultado {
  aprobado: boolean;
  puntaje: number;
  correctas: number;
  total: number;
  mensaje?: string;
  certificado?: Certificado;
  xpGanado?: number;
  xpTotal?: number;
  nivel?: number;
  insigniasNuevas?: Insignia[];
}

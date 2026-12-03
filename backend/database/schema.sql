-- ============================================================
--  LógicaPlay - Esquema de base de datos (PostgreSQL)
--  Proyecto: Plataforma web gamificada con IA adaptativa
-- ============================================================

DROP TABLE IF EXISTS certificados CASCADE;
DROP TABLE IF EXISTS insignias_usuario CASCADE;
DROP TABLE IF EXISTS insignias CASCADE;
DROP TABLE IF EXISTS progreso CASCADE;
DROP TABLE IF EXISTS respuestas_diagnostico CASCADE;
DROP TABLE IF EXISTS intentos_diagnostico CASCADE;
DROP TABLE IF EXISTS preguntas_diagnostico CASCADE;
DROP TABLE IF EXISTS retos CASCADE;
DROP TABLE IF EXISTS pantallas CASCADE;
DROP TABLE IF EXISTS modulos CASCADE;
DROP TABLE IF EXISTS glosario CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

--usuarios ingreso de carecteres
CREATE TABLE usuarios (
  id               SERIAL PRIMARY KEY,
  nombre           VARCHAR(120) NOT NULL,
  correo           VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash  VARCHAR(255) NOT NULL,
  rol              VARCHAR(20) NOT NULL DEFAULT 'estudiante'
                   CHECK (rol IN ('estudiante', 'admin')),
  avatar           VARCHAR(10) NOT NULL DEFAULT '#6c5ce7',
  xp               INTEGER NOT NULL DEFAULT 0,
  nivel            INTEGER NOT NULL DEFAULT 1,
  racha            INTEGER NOT NULL DEFAULT 0,
  ultima_actividad DATE,
  diagnostico_nivel VARCHAR(20)
                   CHECK (diagnostico_nivel IN ('principiante', 'intermedio', 'avanzado')),
  habilidad        NUMERIC(5,2) NOT NULL DEFAULT 0,
  creado_en        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

--preguntad dee diagnostico
CREATE TABLE preguntas_diagnostico (
  id                 SERIAL PRIMARY KEY,
  modulo             INTEGER NOT NULL CHECK (modulo BETWEEN 1 AND 4),
  dificultad         NUMERIC(4,2) NOT NULL,       -- -2 (fácil) .. 2 (difícil)
  habilidad          VARCHAR(60) NOT NULL,        -- concepto evaluado
  enunciado          TEXT NOT NULL,
  opciones           JSONB NOT NULL,              -- ["opción A", "opción B", ...]
  respuesta_correcta INTEGER NOT NULL,
  explicacion        TEXT NOT NULL,
  activa             BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_preguntas_modulo_dificultad
  ON preguntas_diagnostico (modulo, dificultad);

-- los intentos dentro del aaplicacion y respuestas del diagnostico
CREATE TABLE intentos_diagnostico (
  id               SERIAL PRIMARY KEY,
  usuario_id       INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  iniciado_en      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finalizado_en    TIMESTAMPTZ,
  puntaje          NUMERIC(5,2) NOT NULL DEFAULT 0,
  aciertos         INTEGER NOT NULL DEFAULT 0,
  total            INTEGER NOT NULL DEFAULT 0,
  habilidad_final  NUMERIC(5,2) NOT NULL DEFAULT 0,
  nivel_asignado   VARCHAR(20)
);

CREATE INDEX idx_intentos_usuario ON intentos_diagnostico (usuario_id, finalizado_en);

CREATE TABLE respuestas_diagnostico (
  id                  SERIAL PRIMARY KEY,
  intento_id          INTEGER NOT NULL REFERENCES intentos_diagnostico(id) ON DELETE CASCADE,
  pregunta_id         INTEGER NOT NULL REFERENCES preguntas_diagnostico(id),
  opcion_seleccionada INTEGER NOT NULL,
  es_correcta         BOOLEAN NOT NULL,
  dificultad          NUMERIC(4,2) NOT NULL,
  respondido_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (intento_id, pregunta_id)
);

-- modulos con las 30 pantallas de la aplicacion, tambien contando con los retos
CREATE TABLE modulos (
  id          SERIAL PRIMARY KEY,
  codigo      VARCHAR(20) NOT NULL UNIQUE,
  nombre      VARCHAR(120) NOT NULL,
  descripcion TEXT NOT NULL,
  orden       INTEGER NOT NULL,
  icono       VARCHAR(50) NOT NULL DEFAULT 'book',
  color       VARCHAR(20) NOT NULL DEFAULT '#6c5ce7'
);

CREATE TABLE pantallas (
  id             SERIAL PRIMARY KEY,
  numero         INTEGER NOT NULL UNIQUE CHECK (numero BETWEEN 1 AND 30),
  modulo_id      INTEGER REFERENCES modulos(id) ON DELETE SET NULL,
  tipo           VARCHAR(30) NOT NULL,   -- bienvenida, auth, diagnostico, leccion, feedback, victoria, evaluacion
  titulo         VARCHAR(160) NOT NULL,
  subtitulo      VARCHAR(255),
  contenido      JSONB NOT NULL DEFAULT '{}'::jsonb,
  xp_recompensa  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE retos (
  id                SERIAL PRIMARY KEY,
  pantalla_id       INTEGER NOT NULL REFERENCES pantallas(id) ON DELETE CASCADE,
  tipo              VARCHAR(20) NOT NULL
                    CHECK (tipo IN ('opcion_multiple', 'completar', 'ordenar', 'emparejar', 'codigo')),
  enunciado         TEXT NOT NULL,
  codigo            TEXT,
  opciones          JSONB,
  respuesta_correcta JSONB NOT NULL,
  explicacion       TEXT NOT NULL,
  dificultad        NUMERIC(4,2) NOT NULL DEFAULT 0,
  xp                INTEGER NOT NULL DEFAULT 20,
  orden             INTEGER NOT NULL DEFAULT 1
);

-- todo el proceso y conn las insignias que se tiene dentro de la app
CREATE TABLE progreso (
  id            SERIAL PRIMARY KEY,
  usuario_id    INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pantalla_id   INTEGER NOT NULL REFERENCES pantallas(id) ON DELETE CASCADE,
  estado        VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                CHECK (estado IN ('pendiente', 'en_progreso', 'completado')),
  puntaje       INTEGER NOT NULL DEFAULT 0,
  intentos      INTEGER NOT NULL DEFAULT 0,
  xp_ganado     INTEGER NOT NULL DEFAULT 0,
  completado_en TIMESTAMPTZ,
  UNIQUE (usuario_id, pantalla_id)
);

CREATE INDEX idx_progreso_usuario ON progreso (usuario_id, estado);

CREATE TABLE insignias (
  id          SERIAL PRIMARY KEY,
  codigo      VARCHAR(40) NOT NULL UNIQUE,
  nombre      VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  icono       VARCHAR(20) NOT NULL DEFAULT 'medal',
  criterio    VARCHAR(255) NOT NULL
);

CREATE TABLE insignias_usuario (
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  insignia_id INTEGER NOT NULL REFERENCES insignias(id) ON DELETE CASCADE,
  obtenida_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, insignia_id)
);

CREATE TABLE glosario (
  id         SERIAL PRIMARY KEY,
  termino    VARCHAR(100) NOT NULL,
  definicion TEXT NOT NULL,
  ejemplo    TEXT,
  categoria  VARCHAR(60) NOT NULL
);

CREATE TABLE certificados (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  codigo      VARCHAR(40) NOT NULL UNIQUE,
  puntaje     NUMERIC(5,2) NOT NULL,
  emitido_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

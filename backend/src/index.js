import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import diagnosticoRoutes from './routes/diagnostico.routes.js';
import contenidoRoutes from './routes/contenido.routes.js';
import adminRoutes from './routes/admin.routes.js';
import certificadosRoutes from './routes/certificados.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const origenes = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

// En desarrollo la app puede abrirse desde cualquier puerto local
// (ng serve, Live Preview del editor, túneles locales, etc.).
const origenLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin(origen, callback) {
      // Peticiones sin origen (Postman, curl, health checks) siempre pasan.
      if (!origen) return callback(null, true);
      if (origenes.includes(origen) || origenLocal.test(origen)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res) => {
  res.json({ ok: true, servicio: 'LógicaPlay API', fecha: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/diagnostico', diagnosticoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/certificados', certificadosRoutes);
app.use('/api', contenidoRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada.' });
});

app.use((error, req, res, next) => {
  console.error('Error no controlado:', error);
  if (res.headersSent) return next(error);
  return res.status(500).json({ message: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`\n[LISTO] LógicaPlay API escuchando en http://localhost:${PORT}/api`);
  console.log(`   Salud: http://localhost:${PORT}/api/health\n`);
});

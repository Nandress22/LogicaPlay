import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, '..');

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('\n[ERROR] Falta DATABASE_URL en backend/.env');
  console.error('   Copia backend/.env.example a backend/.env y ajusta tu contraseña.\n');
  process.exit(1);
}

const url = new URL(databaseUrl);
const nombreBase = decodeURIComponent(url.pathname.replace(/^\//, ''));

if (!/^[a-zA-Z0-9_]+$/.test(nombreBase)) {
  console.error('[ERROR] El nombre de la base de datos solo puede tener letras, números y guiones bajos.');
  process.exit(1);
}

const adminUrl = new URL(databaseUrl);
adminUrl.pathname = '/postgres';

async function crearBaseSiNoExiste() {
  const admin = new Client({ connectionString: adminUrl.toString() });
  try {
    await admin.connect();
    const existe = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [nombreBase]);
    if (existe.rowCount === 0) {
      await admin.query(`CREATE DATABASE "${nombreBase}" ENCODING 'UTF8'`);
      console.log(`[OK] Base de datos "${nombreBase}" creada.`);
    } else {
      console.log(`[INFO]  La base de datos "${nombreBase}" ya existe.`);
    }
  } finally {
    await admin.end();
  }
}

async function ejecutarSql(client, archivo) {
  const ruta = path.join(raiz, 'database', archivo);
  const sql = fs.readFileSync(ruta, 'utf8');
  console.log(`[INFO] Ejecutando ${archivo}...`);
  await client.query(sql);
  console.log(`[OK] ${archivo} ejecutado.`);
}

async function main() {
  try {
    await crearBaseSiNoExiste();
  } catch (error) {
    console.error('\n[ERROR] No se pudo conectar a PostgreSQL.');
    console.error('   Revisa que el servicio esté encendido y que la contraseña de DATABASE_URL sea correcta.');
    console.error(`   Detalle: ${error.message}\n`);
    process.exit(1);
  }

  const client = new Client({ connectionString: databaseUrl });
  try {
    await client.connect();
    await ejecutarSql(client, 'schema.sql');
    await ejecutarSql(client, 'seed.sql');
    console.log('\n[LISTO] Base de datos lista. Usuario demo: demo@logicaplay.com / Demo1234');
    console.log('   Admin: admin@logicaplay.com / Admin1234\n');
  } catch (error) {
    console.error('\n[ERROR] Error ejecutando los scripts SQL:');
    console.error(error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

main();

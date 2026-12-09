const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// Los scripts SQL viven dentro del repositorio: backend/database/
const DIR_SQL = path.resolve(__dirname, '../database');
const DB_NAME = 'cerebrum';

// El orden importa: cada archivo depende del anterior.
const ARCHIVOS = [
  { archivo: 'Cerebrum.sql', desc: 'Esquema v4.2 (12 tablas)' },
  { archivo: 'ceredt_migrado.sql', desc: 'Usuarios, cursos, materias, temas, preguntas' },
  { archivo: 'cerebrum_ddl_ajustado.sql', desc: 'UNIQUE, CHECK e indices adicionales' },
  { archivo: 'cerebrum_v4_2_dml.sql', desc: 'Datos complementarios + consultas DML' },
];

function leerScripts() {
  const faltantes = [];
  const scripts = ARCHIVOS.map((a) => {
    const ruta = path.join(DIR_SQL, a.archivo);
    if (!fs.existsSync(ruta)) {
      faltantes.push(a.archivo);
      return null;
    }
    return { ...a, sql: fs.readFileSync(ruta, 'utf8') };
  });
  if (faltantes.length) {
    throw new Error(
      `Faltan archivos SQL en ${DIR_SQL}:\n  - ${faltantes.join('\n  - ')}\n` +
        'No se tocó la base de datos.'
    );
  }
  return scripts;
}

async function cargarBaseDeDatos() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('El seed borra la base de datos y no se permite con NODE_ENV=production.');
  }

  // Se leen todos los scripts ANTES de borrar nada.
  const scripts = leerScripts();

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    multipleStatements: true, // los scripts traen varias sentencias y variables (@hash, @id_curso)
    charset: 'utf8mb4',
  });

  try {
    console.log(`Reiniciando la base de datos \`${DB_NAME}\`...`);
    await conn.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);

    // Todos los scripts se ejecutan en la MISMA conexion (comparten variables de sesion).
    for (const [i, s] of scripts.entries()) {
      console.log(`[${i + 1}/${scripts.length}] ${s.archivo} - ${s.desc}`);
      try {
        await conn.query(s.sql);
      } catch (err) {
        err.message = `Error en ${s.archivo}: ${err.sqlMessage || err.message}`;
        throw err;
      }
    }

    // Verificacion rapida
    await conn.query(`USE \`${DB_NAME}\``);
    const [porRol] = await conn.query(
      'SELECT rol, COUNT(*) AS cuentas FROM usuario GROUP BY rol ORDER BY rol'
    );
    const [[tot]] = await conn.query(
      `SELECT (SELECT COUNT(*) FROM matricula) AS matriculas,
              (SELECT COUNT(*) FROM tema) AS temas,
              (SELECT COUNT(*) FROM pregunta) AS preguntas,
              (SELECT COUNT(*) FROM evaluacion) AS evaluaciones,
              (SELECT COUNT(*) FROM progreso_tema) AS progresos`
    );
    console.log('\nUsuarios por rol:');
    console.table(porRol);
    console.log('Totales:');
    console.table([tot]);
    console.log('\nBase de datos cerebrum v4.2 cargada correctamente.');
    console.log('Cuentas migradas: contrasena Demo1234 (ej. admin@cerebrum.com, estudiante1@cerebrum.com).');
  } finally {
    await conn.end();
  }
}

cargarBaseDeDatos()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\nError ejecutando seed:', err.message);
    process.exit(1);
  });
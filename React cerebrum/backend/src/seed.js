const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function cargarBaseDeDatos() {
  const schemaPath = path.resolve(__dirname, '../../../Base de datos/cerebrum_v2.sql');
  const seedPath = path.resolve(__dirname, '../../../Base de datos/cerebrum_v2_seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    console.log('Reiniciando y creando esquema cerebrum v3.0...');
    await conn.query('DROP DATABASE IF EXISTS `cerebrum`;');
    await conn.query(schemaSql);
    console.log('Cargando datos semilla...');
    await conn.query(seedSql);
    console.log('Base de datos cerebrum v3.0 cargada exitosamente.');
  } finally {
    await conn.end();
  }
}

cargarBaseDeDatos()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  });

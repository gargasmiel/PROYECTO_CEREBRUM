<<<<<<< HEAD
const bcrypt = require('bcryptjs');
const pool = require('./config/db');
require('dotenv').config();
async function crearUsuarioAdmin() {
  const primer_nombre = process.env.SEED_ADMIN_NOMBRE || 'Administrador';
  const primer_apellido = process.env.SEED_ADMIN_APELLIDO || 'CEREBRUM';
  const telefono = process.env.SEED_ADMIN_TELEFONO || '0000000000';
  const correo = process.env.SEED_ADMIN_EMAIL || 'admin@cerebrum.com';
  const passwordPlano = process.env.SEED_ADMIN_PASSWORD || 'Admin1234';
  try{
     const [existentes] = await pool.query('SELECT id_usuario FROM usuario WHERE correo = ?', [correo]);

     if (existentes.length > 0){
        console.log(`El usuario ${correo} ya existe. No se crea de nuevo.`);
      process.exit(0);
    
     }
     const passwordEncriptada = await bcrypt.hash(passwordPlano, 10);
     await pool.query(
      'INSERT INTO usuario (primer_nombre, primer_apellido, telefono, correo, contrasena, rol, activo) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [primer_nombre, primer_apellido, telefono, correo, passwordEncriptada, 'admin', 1]
    );
    console.log('Usuario administrador creado con exito:');
    console.log(`  correo:    ${correo}`);
    console.log(`  contrasena: ${passwordPlano} (guardada encriptada en la base de datos)`);
    process.exit(0);
  } catch (error) {
    console.error('Error creando el usuario administrador:', error);
    process.exit(1);
=======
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
>>>>>>> 758b0fd877cbe4a710b4b448799d397ab7ec41ce
  }
}

cargarBaseDeDatos()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  });

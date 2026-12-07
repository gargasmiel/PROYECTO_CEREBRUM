const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const {
  obtenerPerfilCompleto,
  correoExisteGlobal,
  inicializarProgresoMatricula,
  normalizarTipoDocumento,
} = require('../utils/cuentaHelper');

const MAX_INTENTOS = 5;
const JWT_FALLBACK = 'cerebrum_jwt_secret_v3_2026';

function emitirToken(perfil) {
  const payload = {
    id: perfil.id_usuario,
    id_usuario: perfil.id_usuario,
    id_estudiante: perfil.rol === 'estudiante' ? perfil.id_usuario : null,
    id_profesor: perfil.rol === 'profesor' ? perfil.id_usuario : null,
    tipoCuenta: 'usuario',
    rol: perfil.rol,
    correo: perfil.correo,
    tv: Number(perfil.token_version) || 0,
  };
  return jwt.sign(payload, process.env.JWT_SECRET || JWT_FALLBACK, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

async function cursosPublicos(req, res) {
  try {
    const [cursos] = await pool.query(
      'SELECT id_curso, numero_grado, nombre, nivel_escolar FROM curso WHERE activo = 1 ORDER BY numero_grado ASC'
    );
    return res.json({ cursos });
  } catch (error) {
    console.error('Error listando cursos públicos:', error);
    return res.status(500).json({ mensaje: 'Error al consultar los cursos disponibles.' });
  }
}

async function registroEstudiante(req, res) {
  const conn = await pool.getConnection();
  try {
    const {
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      tipo_documento,
      numero_documento,
      correo,
      contrasena,
      password,
      telefono,
      id_curso,
      rol,
    } = req.body || {};

    // Seguridad estricta: el autorregistro público solo permite crear estudiantes
    if (rol && String(rol).trim().toLowerCase() !== 'estudiante') {
      return res.status(403).json({
        mensaje: 'El registro público solo permite crear cuentas con rol estudiante. Los profesores y administrativos son registrados por Administración.',
      });
    }

    const pNombre = String(primer_nombre || '').trim();
    const sNombre = String(segundo_nombre || '').trim() || null;
    const pApellido = String(primer_apellido || '').trim();
    const sApellido = String(segundo_apellido || '').trim() || null;
    const tipoDoc = normalizarTipoDocumento(tipo_documento);
    const numDoc = String(numero_documento || '').trim();
    const email = String(correo || '').trim().toLowerCase();
    const pass = String(contrasena || password || '');
    const tel = String(telefono || '').trim() || null;
    const cursoId = Number(id_curso);

    if (!pNombre || !pApellido || !tipoDoc || !numDoc || !email || !pass || !cursoId) {
      return res.status(400).json({
        mensaje: 'Completa nombre, apellido, tipo y número de documento, correo, contraseña y curso a cursar.',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ mensaje: 'Ingresa un correo electrónico válido.' });
    }
    if (pass.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    if (await correoExisteGlobal(email)) {
      return res.status(409).json({ mensaje: 'Este correo electrónico ya se encuentra registrado.' });
    }

    const [docDup] = await conn.query(
      'SELECT id_usuario FROM usuario WHERE tipo_documento = ? AND numero_documento = ? LIMIT 1',
      [tipoDoc, numDoc]
    );
    if (docDup.length) {
      return res.status(409).json({ mensaje: `Ya existe un usuario con documento ${tipoDoc} ${numDoc}.` });
    }

    const [cursoRows] = await conn.query(
      'SELECT id_curso, nombre FROM curso WHERE id_curso = ? AND activo = 1 LIMIT 1',
      [cursoId]
    );
    if (!cursoRows.length) {
      return res.status(400).json({ mensaje: 'El curso seleccionado no existe o está inactivo.' });
    }

    const hash = await bcrypt.hash(pass, 10);
    const anioLectivo = new Date().getFullYear();

    await conn.beginTransaction();

    const [uRes] = await conn.query(
      `INSERT INTO usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
         tipo_documento, numero_documento, correo, contrasena_hash, telefono,
         rol, especialidad, perlas_disponibles, racha_actual,
         cosmeticos_comprados_json, logros_json, historial_perlas_json, ultimo_acceso, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'estudiante', NULL, 0, 0, '[]', '[]', '[]', NOW(), 1)`,
      [pNombre, sNombre, pApellido, sApellido, tipoDoc, numDoc, email, hash, tel]
    );
    const idUsuario = uRes.insertId;

    const [mRes] = await conn.query(
      `INSERT INTO matricula
        (id_estudiante, id_curso, registrado_por, anio_lectivo, nota_curso,
         notas_materias_json, diagnostico_puntaje, diagnostico_json, estado, activo)
       VALUES (?, ?, NULL, ?, 0.00, '[]', NULL, NULL, 'activa', 1)`,
      [idUsuario, cursoId, anioLectivo]
    );

    await inicializarProgresoMatricula(conn, mRes.insertId, cursoId);
    await conn.commit();

    const perfil = await obtenerPerfilCompleto({ id: idUsuario });
    const token = emitirToken(perfil);

    return res.status(201).json({
      mensaje: `¡Bienvenido a ${cursoRows[0].nombre}! Completa ahora tu encuesta diagnóstica de 15 preguntas.`,
      token,
      usuario: perfil,
      requiere_diagnostico: true,
    });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El correo o documento ingresado ya existe en la plataforma.' });
    }
    console.error('Error en registroEstudiante:', error);
    return res.status(500).json({ mensaje: 'Error del servidor al registrar estudiante.' });
  } finally {
    conn.release();
  }
}

async function login(req, res) {
  try {
    const correo = String(req.body.correo || '').trim().toLowerCase();
    const contrasena = req.body.contrasena || req.body.password || '';

    if (!correo || !contrasena) {
      return res.status(400).json({ mensaje: 'El correo y la contraseña son obligatorios.' });
    }

    // Autenticación unificada en tabla usuario (admin, academia, profesor, estudiante)
    const [uRows] = await pool.query(
      `SELECT id_usuario, correo, contrasena_hash, rol, intentos_fallidos, bloqueado, activo
       FROM usuario WHERE LOWER(correo) = ? LIMIT 1`,
      [correo]
    );

    if (uRows.length === 0) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
    }

    const u = uRows[0];
    if (Number(u.activo) === 0) {
      return res.status(403).json({ mensaje: 'Esta cuenta está desactivada. Contacta al administrador.' });
    }
    if (Number(u.bloqueado) === 1) {
      return res.status(403).json({ mensaje: 'Cuenta bloqueada por intentos fallidos. Solicita desbloqueo.' });
    }

    const ok = await bcrypt.compare(contrasena, u.contrasena_hash);
    if (!ok) {
      const nuevos = Number(u.intentos_fallidos) + 1;
      const bloquear = nuevos >= MAX_INTENTOS ? 1 : 0;
      await pool.query(
        'UPDATE usuario SET intentos_fallidos = ?, bloqueado = ? WHERE id_usuario = ?',
        [nuevos, bloquear, u.id_usuario]
      );
      return res.status(401).json({
        mensaje: bloquear
          ? 'Cuenta bloqueada tras 5 intentos fallidos.'
          : 'Correo o contraseña incorrectos.',
      });
    }

    await pool.query(
      'UPDATE usuario SET intentos_fallidos = 0, ultimo_acceso = NOW() WHERE id_usuario = ?',
      [u.id_usuario]
    );

    const perfil = await obtenerPerfilCompleto({ id: u.id_usuario });
    if (!perfil) {
      return res.status(403).json({ mensaje: 'Tu perfil de usuario está inactivo.' });
    }

    const token = emitirToken(perfil);
    return res.json({ token, usuario: perfil });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ mensaje: 'Error del servidor al iniciar sesión.' });
  }
}

async function perfil(req, res) {
  try {
    const data = await obtenerPerfilCompleto(req.usuario);
    if (!data) {
      return res.status(404).json({ mensaje: 'Perfil no encontrado o inactivo.' });
    }
    return res.json({ usuario: data });
  } catch (error) {
    console.error('Error en perfil:', error);
    return res.status(500).json({ mensaje: 'Error al consultar el perfil.' });
  }
}

async function actualizarPerfil(req, res) {
  try {
    const {
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      telefono,
      contrasena_actual,
      contrasena_nueva,
    } = req.body;

    const idVal = req.usuario.id || req.usuario.id_usuario || req.usuario.id_estudiante;

    if (contrasena_nueva) {
      if (!contrasena_actual) {
        return res.status(400).json({ mensaje: 'Debes indicar tu contraseña actual para cambiarla.' });
      }
      if (String(contrasena_nueva).length < 6) {
        return res.status(400).json({ mensaje: 'La nueva contraseña debe tener al menos 6 caracteres.' });
      }
      const [rows] = await pool.query('SELECT contrasena_hash FROM usuario WHERE id_usuario = ?', [idVal]);
      const match = rows.length && (await bcrypt.compare(contrasena_actual, rows[0].contrasena_hash));
      if (!match) {
        return res.status(400).json({ mensaje: 'La contraseña actual es incorrecta.' });
      }
      const hash = await bcrypt.hash(contrasena_nueva, 10);
      await pool.query(
      'UPDATE usuario SET contrasena_hash = ?, debe_cambiar_contrasena = 0 WHERE id_usuario = ?',
        [hash, idVal]
      );
    }

    if (primer_nombre && primer_apellido) {
      await pool.query(
        `UPDATE usuario
         SET primer_nombre = ?, segundo_nombre = ?, primer_apellido = ?, segundo_apellido = ?, telefono = ?
         WHERE id_usuario = ?`,
        [
          primer_nombre.trim(),
          segundo_nombre ? segundo_nombre.trim() : null,
          primer_apellido.trim(),
          segundo_apellido ? segundo_apellido.trim() : null,
          telefono ? telefono.trim() : null,
          idVal,
        ]
      );
    }

    const actualizado = await obtenerPerfilCompleto(req.usuario);
    return res.json({ mensaje: 'Perfil actualizado correctamente.', usuario: actualizado });
  } catch (error) {
    console.error('Error actualizando perfil:', error);
    return res.status(500).json({ mensaje: 'Error al actualizar el perfil.' });
  }
}

module.exports = {
  cursosPublicos,
  registroEstudiante,
  login,
  perfil,
  actualizarPerfil,
};

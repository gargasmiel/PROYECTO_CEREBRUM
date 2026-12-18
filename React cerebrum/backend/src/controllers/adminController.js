const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../config/db');
const {
  correoExisteGlobal,
  normalizarTipoDocumento,
  inicializarProgresoMatricula,
} = require('../utils/cuentaHelper');

// Alfabeto sin caracteres ambiguos (0/O, 1/l/I) para que la clave temporal sea fácil de dictar.
const ALFABETO_TEMPORAL = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

function generarContrasenaTemporal(longitud = 12) {
  let out = '';
  for (let i = 0; i < longitud; i += 1) {
    out += ALFABETO_TEMPORAL[crypto.randomInt(ALFABETO_TEMPORAL.length)];
  }
  return out;
}

async function registrarAuditoria(conn, req, accion, idObjetivo, detalle) {
  try {
    await conn.query(
      'INSERT INTO auditoria_admin (id_admin, accion, id_objetivo, detalle, ip) VALUES (?, ?, ?, ?, ?)',
      [req.usuario.id, accion, idObjetivo || null, detalle ? String(detalle).slice(0, 300) : null, req.ip || null]
    );
  } catch (e) {
    console.error('No se pudo registrar auditoría:', e.message);
  }
}

async function dashboard(req, res) {
  try {
    const [[totales]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM usuario WHERE rol = 'academia' AND activo = 1) AS total_coordinadores,
        (SELECT COUNT(*) FROM usuario WHERE rol = 'profesor' AND activo = 1) AS total_profesores,
        (SELECT COUNT(*) FROM usuario WHERE rol = 'estudiante' AND activo = 1) AS total_estudiantes,
        (SELECT COUNT(*) FROM matricula WHERE estado = 'activa' AND activo = 1) AS matriculas_activas,
        (SELECT COUNT(*) FROM materia WHERE activo = 1) AS total_materias,
        (SELECT COUNT(*) FROM tema WHERE activo = 1) AS total_temas,
        (SELECT COUNT(*) FROM subtema WHERE activo = 1) AS total_subtemas,
        (SELECT ROUND(COALESCE(AVG(nota_curso), 0), 2) FROM matricula WHERE estado = 'activa' AND activo = 1) AS promedio_global
    `);

    const [cursosResumen] = await pool.query(`
      SELECT c.id_curso, c.nombre AS curso_nombre, c.nivel_escolar,
             COUNT(m.id_matricula) AS estudiantes,
             ROUND(COALESCE(AVG(m.nota_curso), 0), 2) AS promedio
      FROM curso c
      LEFT JOIN matricula m ON m.id_curso = c.id_curso AND m.estado = 'activa' AND m.activo = 1
      GROUP BY c.id_curso, c.nombre, c.nivel_escolar
      ORDER BY c.numero_grado ASC
    `);

    return res.json({ totales, cursos_resumen: cursosResumen });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar el panel administrativo.' });
  }
}

async function listarCatalogos(req, res) {
  try {
    const [cursos] = await pool.query('SELECT * FROM curso WHERE activo = 1 ORDER BY numero_grado ASC');
    const [materias] = await pool.query('SELECT * FROM materia ORDER BY id_materia ASC');
    return res.json({ cursos, materias });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar catálogos.' });
  }
}

function validarCurso(body) {
  const grado = Number(body?.grado ?? body?.numero_grado);
  const grupo = String(body?.grupo || '').trim().toUpperCase();
  const nivelEscolar = String(body?.nivel_escolar || '');
  const nombre = String(body?.nombre || `${grado}°${grupo ? ` ${grupo}` : ''}`).trim();

  if (!Number.isInteger(grado) || grado < 1 || grado > 11) {
    return { error: 'El grado debe ser un número entre 1 y 11.' };
  }
  if (grupo.length > 4) {
    return { error: 'El grupo no puede tener más de 4 caracteres.' };
  }
  if (!['primaria', 'secundaria', 'media'].includes(nivelEscolar)) {
    return { error: 'El nivel escolar no es válido.' };
  }
  if (!nombre || nombre.length > 40) {
    return { error: 'El nombre del curso es obligatorio y no puede superar 40 caracteres.' };
  }

  return { grado, grupo, nivelEscolar, nombre };
}

async function listarCursos(req, res) {
  try {
    const [cursos] = await pool.query(`
      SELECT c.id_curso, c.numero_grado AS grado, c.grupo, c.nombre,
             c.nivel_escolar, c.activo, COUNT(DISTINCT m.id_estudiante) AS estudiantes
      FROM curso c
      LEFT JOIN matricula m
        ON m.id_curso = c.id_curso AND m.estado = 'activa' AND m.activo = 1
      GROUP BY c.id_curso, c.numero_grado, c.grupo, c.nombre, c.nivel_escolar, c.activo
      ORDER BY c.numero_grado ASC, c.grupo ASC, c.id_curso ASC
    `);
    return res.json({ cursos });
  } catch (error) {
    console.error('Error al listar cursos:', error);
    return res.status(500).json({ mensaje: 'Error al listar cursos.' });
  }
}

async function crearCurso(req, res) {
  const curso = validarCurso(req.body || {});
  if (curso.error) return res.status(400).json({ mensaje: curso.error });

  try {
    const [resultado] = await pool.query(
      `INSERT INTO curso (numero_grado, grupo, nombre, nivel_escolar, activo)
       VALUES (?, ?, ?, ?, 1)`,
      [curso.grado, curso.grupo, curso.nombre, curso.nivelEscolar]
    );
    return res.status(201).json({
      mensaje: 'Curso creado correctamente.',
      id_curso: resultado.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe un curso con ese nombre o grupo para el grado.' });
    }
    console.error('Error al crear curso:', error);
    return res.status(500).json({ mensaje: 'Error al crear el curso.' });
  }
}

async function actualizarCurso(req, res) {
  const curso = validarCurso(req.body || {});
  if (curso.error) return res.status(400).json({ mensaje: curso.error });

  try {
    const [resultado] = await pool.query(
      `UPDATE curso
       SET numero_grado = ?, grupo = ?, nombre = ?, nivel_escolar = ?
       WHERE id_curso = ?`,
      [curso.grado, curso.grupo, curso.nombre, curso.nivelEscolar, req.params.id]
    );
    if (!resultado.affectedRows) {
      const [existentes] = await pool.query(
        'SELECT id_curso FROM curso WHERE id_curso = ? LIMIT 1',
        [req.params.id]
      );
      if (!existentes.length) return res.status(404).json({ mensaje: 'Curso no encontrado.' });
    }
    return res.json({ mensaje: 'Curso actualizado correctamente.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe un curso con ese nombre o grupo para el grado.' });
    }
    console.error('Error al actualizar curso:', error);
    return res.status(500).json({ mensaje: 'Error al actualizar el curso.' });
  }
}

async function estadoCurso(req, res) {
  const estado = req.body?.activo;
  const activo = Number(estado);
  if (![0, 1, '0', '1', false, true].includes(estado)) {
    return res.status(400).json({ mensaje: 'El estado del curso debe ser activo (1) o inactivo (0).' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE curso SET activo = ? WHERE id_curso = ?',
      [activo, req.params.id]
    );
    if (!resultado.affectedRows) {
      const [existentes] = await pool.query(
        'SELECT id_curso FROM curso WHERE id_curso = ? LIMIT 1',
        [req.params.id]
      );
      if (!existentes.length) return res.status(404).json({ mensaje: 'Curso no encontrado.' });
    }
    return res.json({ mensaje: 'Estado del curso actualizado.' });
  } catch (error) {
    console.error('Error al cambiar estado del curso:', error);
    return res.status(500).json({ mensaje: 'Error al cambiar el estado del curso.' });
  }
}

// --- MATERIAS EXTENSIBLES ---
async function listarMaterias(req, res) {
  try {
    const [materias] = await pool.query(
      `SELECT m.*, CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS creador_nombre
       FROM materia m
       LEFT JOIN usuario u ON u.id_usuario = m.creado_por
       ORDER BY m.id_materia ASC`
    );
    return res.json({ materias });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar materias.' });
  }
}

async function crearMateria(req, res) {
  try {
    const { nombre, descripcion, icono } = req.body;
    if (!nombre || !nombre.trim()) {
      return res.status(400).json({ mensaje: 'El nombre de la materia es obligatorio.' });
    }
    const [r] = await pool.query(
      'INSERT INTO materia (nombre, descripcion, icono, creado_por, activo) VALUES (?, ?, ?, ?, 1)',
      [nombre.trim(), (descripcion || 'Materia curricular del sistema.').trim(), (icono || 'bi-journal-bookmark-fill').trim(), req.usuario.id]
    );
    return res.status(201).json({ mensaje: 'Materia creada exitosamente.', id_materia: r.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ya existe una materia con ese nombre.' });
    return res.status(500).json({ mensaje: 'Error al crear la materia.' });
  }
}

async function actualizarMateria(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, icono } = req.body;
    await pool.query(
      'UPDATE materia SET nombre = ?, descripcion = ?, icono = ? WHERE id_materia = ?',
      [nombre.trim(), (descripcion || '').trim(), icono || 'bi-book', id]
    );
    return res.json({ mensaje: 'Materia actualizada correctamente.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ya existe otra materia con ese nombre.' });
    return res.status(500).json({ mensaje: 'Error al actualizar la materia.' });
  }
}

async function estadoMateria(req, res) {
  try {
    await pool.query('UPDATE materia SET activo = ? WHERE id_materia = ?', [Number(req.body.activo) ? 1 : 0, req.params.id]);
    return res.json({ mensaje: 'Estado de la materia actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado de la materia.' });
  }
}

async function eliminarMateria(req, res) {
  try {
    const [r] = await pool.query('DELETE FROM materia WHERE id_materia = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ mensaje: 'Materia no encontrada.' });
    return res.json({ mensaje: 'Materia eliminada.' });
  } catch (error) {
    if (['ER_ROW_IS_REFERENCED_2', 'ER_ROW_IS_REFERENCED'].includes(error.code)) {
      return res.status(409).json({ mensaje: 'La materia tiene contenido asociado. Puedes ocultarla en su lugar.' });
    }
    return res.status(500).json({ mensaje: 'Error al eliminar la materia.' });
  }
}

// --- CONTROL GLOBAL DE CUENTAS (TABLA ÚNICA usuario + profesor_materia) ---
async function listarUsuariosGlobal(req, res) {
  try {
    const [todos] = await pool.query(`
      SELECT u.id_usuario AS id, u.id_usuario,
             u.primer_nombre, u.segundo_nombre, u.primer_apellido, u.segundo_apellido,
             u.tipo_documento, u.numero_documento, u.correo, u.telefono,
             u.rol, u.especialidad, u.perlas_disponibles, u.bloqueado, u.activo,
             u.ultimo_acceso, u.creado_en,
             (SELECT c.nombre FROM matricula m INNER JOIN curso c ON c.id_curso = m.id_curso
              WHERE m.id_estudiante = u.id_usuario AND m.estado = 'activa' AND m.activo = 1
              ORDER BY m.anio_lectivo DESC, m.id_matricula DESC LIMIT 1) AS curso_actual,
             (SELECT m.diagnostico_puntaje FROM matricula m
              WHERE m.id_estudiante = u.id_usuario AND m.estado = 'activa' AND m.activo = 1
              ORDER BY m.anio_lectivo DESC, m.id_matricula DESC LIMIT 1) AS diagnostico_puntaje
      FROM usuario u
      ORDER BY u.id_usuario DESC
    `);

    const [asigRows] = await pool.query(`
      SELECT pm.id_profesor, pm.id_curso, pm.id_materia,
             c.nombre AS curso_nombre, m.nombre AS materia_nombre
      FROM profesor_materia pm
      INNER JOIN curso c ON c.id_curso = pm.id_curso
      INNER JOIN materia m ON m.id_materia = pm.id_materia
      ORDER BY c.numero_grado ASC, m.id_materia ASC
    `);

    const asigPorProf = new Map();
    for (const a of asigRows) {
      if (!asigPorProf.has(a.id_profesor)) asigPorProf.set(a.id_profesor, []);
      asigPorProf.get(a.id_profesor).push({
        id_asignacion: `${a.id_curso}-${a.id_materia}`,
        id_curso: a.id_curso,
        id_materia: a.id_materia,
        curso_nombre: a.curso_nombre,
        materia_nombre: a.materia_nombre,
      });
    }

    const usuarios = todos
      .filter((u) => u.rol !== 'estudiante')
      .map((u) => {
        const asigs = u.rol === 'profesor' ? (asigPorProf.get(u.id_usuario) || []) : [];
        return {
          ...u,
          tipo_cuenta: 'usuario',
          asignaciones: asigs,
          total_asignaciones: asigs.length,
        };
      });

    const estudiantes = todos
      .filter((u) => u.rol === 'estudiante')
      .map((u) => ({ ...u, tipo_cuenta: 'usuario' }));

    return res.json({ usuarios, estudiantes });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar cuentas del sistema.' });
  }
}

async function crearUsuario(req, res) {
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
      telefono,
      rol,
      especialidad,
      asignaciones,
      id_curso,
    } = req.body || {};

    if (!primer_nombre || !primer_apellido || !correo || !contrasena) {
      return res.status(400).json({ mensaje: 'Nombre, apellido, correo y contraseña son obligatorios.' });
    }
    if (String(contrasena).length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const rolFinal = ['admin', 'academia', 'profesor', 'estudiante'].includes(rol) ? rol : 'academia';
    const tipoDoc = normalizarTipoDocumento(tipo_documento);
    const numDoc = String(numero_documento || '').trim() || null;

    if (rolFinal === 'profesor' && (!tipoDoc || !numDoc || !String(especialidad || '').trim())) {
      return res.status(400).json({
        mensaje: 'Para registrar un profesor son obligatorios tipo y número de documento y especialidad.',
      });
    }

    if (await correoExisteGlobal(correo)) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado en el sistema.' });
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const esEst = rolFinal === 'estudiante';

    await conn.beginTransaction();

    const [r] = await conn.query(
      `INSERT INTO usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
         tipo_documento, numero_documento, correo, contrasena_hash,
         telefono, rol, especialidad, perlas_disponibles,
         cosmeticos_comprados_json, logros_json, historial_perlas_json, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 1)`,
      [
        primer_nombre.trim(),
        String(segundo_nombre || '').trim() || null,
        primer_apellido.trim(),
        String(segundo_apellido || '').trim() || null,
        tipoDoc,
        numDoc,
        correo.trim().toLowerCase(),
        hash,
        String(telefono || '').trim() || null,
        rolFinal,
        rolFinal === 'profesor' ? String(especialidad || 'General').trim() : null,
        esEst ? '[]' : null,
        esEst ? '[]' : null,
        esEst ? '[]' : null,
      ]
    );

    const nuevoId = r.insertId;

    if (rolFinal === 'profesor' && Array.isArray(asignaciones)) {
      for (const a of asignaciones) {
        const cId = Number(a?.id_curso);
        const mId = Number(a?.id_materia);
        if (cId > 0 && mId > 0) {
          await conn.query(
            'INSERT IGNORE INTO profesor_materia (id_profesor, id_materia, id_curso) VALUES (?, ?, ?)',
            [nuevoId, mId, cId]
          );
        }
      }
    }

    if (esEst && Number(id_curso) > 0) {
      const anioLectivo = new Date().getFullYear();
      const [mRes] = await conn.query(
        `INSERT INTO matricula
          (id_estudiante, id_curso, registrado_por, anio_lectivo, nota_curso, notas_materias_json, estado, activo)
         VALUES (?, ?, ?, ?, 0.00, '[]', 'activa', 1)`,
        [nuevoId, Number(id_curso), req.usuario.id, anioLectivo]
      );
      await inicializarProgresoMatricula(conn, mRes.insertId, Number(id_curso));
    }

    await conn.commit();
    return res.status(201).json({ mensaje: `Cuenta (${rolFinal}) creada exitosamente.`, id_usuario: nuevoId });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Correo o documento duplicado.' });
    return res.status(500).json({ mensaje: 'Error al crear la cuenta.' });
  } finally {
    conn.release();
  }
}

async function actualizarUsuario(req, res) {
  const conn = await pool.getConnection();
  try {
    const idUsuario = Number(req.params.id);
    const body = req.body || {};
    const [rows] = await conn.query('SELECT rol FROM usuario WHERE id_usuario = ? LIMIT 1', [idUsuario]);
    if (!rows.length) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

    await conn.beginTransaction();
    await conn.query(
      `UPDATE usuario SET
         primer_nombre = ?, segundo_nombre = ?, primer_apellido = ?, segundo_apellido = ?,
         tipo_documento = ?, numero_documento = ?, correo = ?, telefono = ?, especialidad = ?
       WHERE id_usuario = ?`,
      [
        String(body.primer_nombre || '').trim(),
        String(body.segundo_nombre || '').trim() || null,
        String(body.primer_apellido || '').trim(),
        String(body.segundo_apellido || '').trim() || null,
        body.tipo_documento ? normalizarTipoDocumento(body.tipo_documento) : null,
        String(body.numero_documento || '').trim() || null,
        String(body.correo || '').trim().toLowerCase(),
        String(body.telefono || '').trim() || null,
        rows[0].rol === 'profesor' ? String(body.especialidad || 'General').trim() : null,
        idUsuario,
      ]
    );

    if (rows[0].rol === 'estudiante' && Number(body.id_curso) > 0) {
      await conn.query(
        "UPDATE matricula SET id_curso = ? WHERE id_estudiante = ? AND estado = 'activa' AND activo = 1",
        [Number(body.id_curso), idUsuario]
      );
    }

    await conn.commit();
    return res.json({ mensaje: 'Datos de la cuenta actualizados.' });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Correo o documento duplicado.' });
    return res.status(500).json({ mensaje: 'Error al actualizar la cuenta.' });
  } finally {
    conn.release();
  }
}

async function asignarProfesorAdmin(req, res) {
  try {
    const idProfesor = Number(req.params.id);
    const idCurso = Number(req.body?.id_curso);
    const idMateria = Number(req.body?.id_materia);

    if (!idProfesor || !idCurso || !idMateria) {
      return res.status(400).json({ mensaje: 'Profesor, materia y curso son obligatorios.' });
    }

    const [rows] = await pool.query(
      "SELECT id_usuario FROM usuario WHERE id_usuario = ? AND rol = 'profesor' LIMIT 1",
      [idProfesor]
    );
    if (!rows.length) return res.status(404).json({ mensaje: 'Profesor no encontrado.' });

    await pool.query(
      'INSERT IGNORE INTO profesor_materia (id_profesor, id_materia, id_curso) VALUES (?, ?, ?)',
      [idProfesor, idMateria, idCurso]
    );

    return res.status(201).json({ mensaje: 'Materia y curso asignados al profesor.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al asignar materia y curso.' });
  }
}

async function quitarAsignacionProfesorAdmin(req, res) {
  try {
    const idProfesor = Number(req.params.id);
    const idCurso = Number(req.body?.id_curso ?? req.query.id_curso);
    const idMateria = Number(req.body?.id_materia ?? req.query.id_materia);

    const [rows] = await pool.query(
      "SELECT id_usuario FROM usuario WHERE id_usuario = ? AND rol = 'profesor' LIMIT 1",
      [idProfesor]
    );
    if (!rows.length) return res.status(404).json({ mensaje: 'Profesor no encontrado.' });

    await pool.query(
      'DELETE FROM profesor_materia WHERE id_profesor = ? AND id_materia = ? AND id_curso = ?',
      [idProfesor, idMateria, idCurso]
    );
    return res.json({ mensaje: 'Asignación docente removida.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al quitar asignación docente.' });
  }
}

async function actualizarEstadoCuenta(req, res) {
  try {
    const { id } = req.params;
    const { activo, bloqueado } = req.body;

    if (Number(id) === Number(req.usuario.id) && activo !== undefined && !Number(activo)) {
      return res.status(400).json({ mensaje: 'No puedes desactivar tu propia cuenta.' });
    }

    const updates = [];
    const params = [];
    if (activo !== undefined) { updates.push('activo = ?'); params.push(Number(activo) ? 1 : 0); }
    if (bloqueado !== undefined) {
      updates.push('bloqueado = ?');
      params.push(Number(bloqueado) ? 1 : 0);
      if (Number(bloqueado) === 0) updates.push('intentos_fallidos = 0');
    }
    if (!updates.length) return res.status(400).json({ mensaje: 'Debes enviar activo o bloqueado.' });
    params.push(id);

    const [r] = await pool.query(`UPDATE usuario SET ${updates.join(', ')} WHERE id_usuario = ?`, params);
    if (!r.affectedRows) return res.status(404).json({ mensaje: 'Cuenta no encontrada.' });
    await registrarAuditoria(pool, req, 'estado_cuenta', Number(id), JSON.stringify({ activo, bloqueado }));
    return res.json({ mensaje: 'Estado de cuenta actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al actualizar la cuenta.' });
  }
}

async function restablecerContrasena(req, res) {
  try {
    const idObjetivo = Number(req.params.id);
    if (!idObjetivo) return res.status(400).json({ mensaje: 'Identificador de usuario inválido.' });
    if (idObjetivo === Number(req.usuario.id)) {
      return res.status(400).json({ mensaje: 'Para cambiar tu propia contraseña usa "Mi Perfil".' });
    }

    const [rows] = await pool.query(
      'SELECT id_usuario, correo, rol FROM usuario WHERE id_usuario = ? LIMIT 1',
      [idObjetivo]
    );
    if (!rows.length) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

    const temporal = generarContrasenaTemporal();
    const hash = await bcrypt.hash(temporal, 10);

    // token_version + 1 invalida cualquier sesión abierta del usuario (ver verificarToken).
    await pool.query(
      `UPDATE usuario
       SET contrasena_hash = ?, debe_cambiar_contrasena = 1,
           intentos_fallidos = 0, bloqueado = 0,
           token_version = IF(token_version >= 65535, 0, token_version + 1)
       WHERE id_usuario = ?`,
      [hash, idObjetivo]
    );

    await registrarAuditoria(pool, req, 'reset_contrasena', idObjetivo, `Reseteo de ${rows[0].correo} (${rows[0].rol})`);

    res.set('Cache-Control', 'no-store');
    return res.json({
      mensaje: 'Contraseña restablecida. Entrégala al usuario por un canal seguro: no se volverá a mostrar.',
      contrasena_temporal: temporal,
      correo: rows[0].correo,
    });
  } catch (error) {
    console.error('Error al restablecer contraseña:', error);
    return res.status(500).json({ mensaje: 'Error al restablecer la contraseña.' });
  }
}

async function listarAuditoria(req, res) {
  try {
    const limite = Math.min(Math.max(Number(req.query.limite) || 50, 1), 200);
    const [filas] = await pool.query(
      `SELECT a.id_auditoria, a.accion, a.id_objetivo, a.detalle, a.ip, a.creado_en,
              CONCAT(ad.primer_nombre, ' ', ad.primer_apellido) AS admin_nombre,
              CONCAT(ob.primer_nombre, ' ', ob.primer_apellido) AS objetivo_nombre
       FROM auditoria_admin a
       INNER JOIN usuario ad ON ad.id_usuario = a.id_admin
       LEFT JOIN usuario ob ON ob.id_usuario = a.id_objetivo
       ORDER BY a.id_auditoria DESC LIMIT ?`,
      [limite]
    );
    return res.json({ auditoria: filas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar la auditoría.' });
  }
}

module.exports = {
  dashboard,
  listarCatalogos,
  listarCursos,
  crearCurso,
  actualizarCurso,
  estadoCurso,
  listarMaterias,
  crearMateria,
  actualizarMateria,
  estadoMateria,
  eliminarMateria,
  listarUsuariosGlobal,
  crearUsuario,
  actualizarUsuario,
  asignarProfesorAdmin,
  quitarAsignacionProfesorAdmin,
  actualizarEstadoCuenta,
  restablecerContrasena,
  listarAuditoria,
};

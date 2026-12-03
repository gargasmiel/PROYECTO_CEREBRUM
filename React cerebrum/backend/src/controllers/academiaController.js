const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const {
  correoExisteGlobal,
  inicializarProgresoMatricula,
  parseJsonSafe,
  normalizarTipoDocumento,
} = require('../utils/cuentaHelper');

async function dashboard(req, res) {
  try {
    const [[totales]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM usuario WHERE rol = 'profesor' AND activo = 1) AS total_profesores,
        (SELECT COUNT(*) FROM usuario WHERE rol = 'estudiante' AND activo = 1) AS total_estudiantes,
        (SELECT COUNT(*) FROM matricula WHERE estado = 'activa' AND activo = 1) AS matriculas_activas,
        (SELECT COUNT(*) FROM materia WHERE activo = 1) AS total_materias,
        (SELECT COUNT(*) FROM tema WHERE activo = 1) AS total_temas,
        (SELECT COUNT(*) FROM subtema WHERE activo = 1) AS total_subtemas,
        (SELECT COUNT(*) FROM biblioteca WHERE activo = 1) AS total_biblioteca,
        (SELECT ROUND(COALESCE(AVG(nota_curso), 0), 2) FROM matricula WHERE estado = 'activa' AND activo = 1) AS promedio_institucional
    `);

    const [cursosResumen] = await pool.query(`
      SELECT c.id_curso, c.nombre AS curso_nombre, COUNT(m.id_matricula) AS estudiantes,
             ROUND(COALESCE(AVG(m.nota_curso), 0), 2) AS promedio
      FROM curso c
      LEFT JOIN matricula m ON m.id_curso = c.id_curso AND m.estado = 'activa' AND m.activo = 1
      GROUP BY c.id_curso, c.nombre
      ORDER BY c.numero_grado ASC
    `);

    return res.json({ totales, cursos_resumen: cursosResumen });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar el panel institucional.' });
  }
}

async function listarProfesores(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT id_usuario, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
             tipo_documento, numero_documento, correo, telefono, especialidad, activo
      FROM usuario
      WHERE rol = 'profesor'
      ORDER BY id_usuario DESC
    `);

    const [asigRows] = await pool.query(`
      SELECT pm.id_profesor, pm.id_curso, pm.id_materia,
             c.nombre AS curso_nombre, m.nombre AS materia_nombre
      FROM profesor_materia pm
      INNER JOIN curso c ON c.id_curso = pm.id_curso
      INNER JOIN materia m ON m.id_materia = pm.id_materia
      ORDER BY c.numero_grado ASC, m.id_materia ASC
    `);

    const profesores = rows.map((p) => ({
      ...p,
      asignaciones: asigRows
        .filter((a) => a.id_profesor === p.id_usuario)
        .map((a) => ({
          id_asignacion: `${a.id_curso}-${a.id_materia}`,
          id_curso: a.id_curso,
          id_materia: a.id_materia,
          curso_nombre: a.curso_nombre,
          materia_nombre: a.materia_nombre,
        })),
    }));

    return res.json({ profesores });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar profesores.' });
  }
}

async function crearProfesor(req, res) {
  try {
    const {
      primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
      tipo_documento, numero_documento, correo, contrasena, telefono, especialidad,
    } = req.body;

    const tipoDoc = normalizarTipoDocumento(tipo_documento);
    if (!primer_nombre || !primer_apellido || !tipoDoc || !numero_documento || !correo || !contrasena) {
      return res.status(400).json({ mensaje: 'Completa todos los campos obligatorios del profesor.' });
    }
    if (await correoExisteGlobal(correo)) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado en la plataforma.' });
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const [uRes] = await pool.query(
      `INSERT INTO usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
         tipo_documento, numero_documento, correo, contrasena_hash, telefono, rol, especialidad, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'profesor', ?, 1)`,
      [
        primer_nombre.trim(),
        segundo_nombre || null,
        primer_apellido.trim(),
        segundo_apellido || null,
        tipoDoc,
        numero_documento.trim(),
        correo.trim().toLowerCase(),
        hash,
        telefono || null,
        (especialidad || 'General').trim(),
      ]
    );

    return res.status(201).json({ mensaje: 'Profesor registrado exitosamente.', id_usuario: uRes.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Correo o documento duplicado.' });
    return res.status(500).json({ mensaje: 'Error al registrar profesor.' });
  }
}

async function estadoProfesor(req, res) {
  try {
    await pool.query(
      "UPDATE usuario SET activo = ? WHERE id_usuario = ? AND rol = 'profesor'",
      [Number(req.body.activo) ? 1 : 0, req.params.id]
    );
    return res.json({ mensaje: 'Estado del profesor actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado del profesor.' });
  }
}

async function asignarProfesor(req, res) {
  try {
    const idProfesor = Number(req.params.id);
    const idCurso = Number(req.body.id_curso);
    const idMateria = Number(req.body.id_materia);

    const [rows] = await pool.query(
      "SELECT id_usuario FROM usuario WHERE id_usuario = ? AND rol = 'profesor' LIMIT 1",
      [idProfesor]
    );
    if (!rows.length) return res.status(404).json({ mensaje: 'Profesor no encontrado.' });

    await pool.query(
      'INSERT IGNORE INTO profesor_materia (id_profesor, id_materia, id_curso) VALUES (?, ?, ?)',
      [idProfesor, idMateria, idCurso]
    );

    return res.status(201).json({ mensaje: 'Asignación docente (profesor_materia) guardada.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al asignar materia y curso al profesor.' });
  }
}

async function quitarAsignacion(req, res) {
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
    return res.json({ mensaje: 'Asignación removida.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al quitar asignación.' });
  }
}

async function listarEstudiantes(req, res) {
  try {
    const [estudiantes] = await pool.query(`
      SELECT e.id_usuario AS id_estudiante, e.id_usuario, e.primer_nombre, e.segundo_nombre,
             e.primer_apellido, e.segundo_apellido, e.tipo_documento, e.numero_documento,
             e.correo, e.telefono, e.perlas_disponibles, e.racha_actual, e.bloqueado, e.activo,
             (SELECT c.nombre FROM matricula m INNER JOIN curso c ON c.id_curso = m.id_curso
              WHERE m.id_estudiante = e.id_usuario AND m.estado = 'activa' AND m.activo = 1
              ORDER BY m.anio_lectivo DESC LIMIT 1) AS curso_actual
      FROM usuario e
      WHERE e.rol = 'estudiante'
      ORDER BY e.id_usuario DESC
    `);
    return res.json({ estudiantes });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar estudiantes.' });
  }
}

async function crearEstudiante(req, res) {
  try {
    const {
      primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
      tipo_documento, numero_documento, correo, contrasena, telefono,
    } = req.body;

    const tipoDocEst = normalizarTipoDocumento(tipo_documento);
    if (!primer_nombre || !primer_apellido || !tipoDocEst || !numero_documento || !correo || !contrasena) {
      return res.status(400).json({ mensaje: 'Todos los datos básicos del estudiante son obligatorios.' });
    }
    if (await correoExisteGlobal(correo)) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado en la plataforma.' });
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const [r] = await pool.query(
      `INSERT INTO usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
         tipo_documento, numero_documento, correo, contrasena_hash, telefono, rol, perlas_disponibles,
         cosmeticos_comprados_json, logros_json, historial_perlas_json, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'estudiante', 0, '[]', '[]', '[]', 1)`,
      [
        primer_nombre.trim(),
        segundo_nombre || null,
        primer_apellido.trim(),
        segundo_apellido || null,
        tipoDocEst,
        numero_documento.trim(),
        correo.trim().toLowerCase(),
        hash,
        telefono || null,
      ]
    );

    return res.status(201).json({ mensaje: 'Estudiante registrado exitosamente.', id_estudiante: r.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Documento o correo ya registrado.' });
    return res.status(500).json({ mensaje: 'Error al registrar estudiante.' });
  }
}

async function estadoEstudiante(req, res) {
  try {
    await pool.query("UPDATE usuario SET activo = ? WHERE id_usuario = ? AND rol = 'estudiante'", [
      Number(req.body.activo) ? 1 : 0, req.params.id,
    ]);
    return res.json({ mensaje: 'Estado del estudiante actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al actualizar estado del estudiante.' });
  }
}

async function listarMatriculas(req, res) {
  try {
    const [matriculas] = await pool.query(`
      SELECT m.*, c.nombre AS curso_nombre, c.numero_grado,
             CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS estudiante_nombre,
             e.correo AS estudiante_correo, e.numero_documento,
             IF(m.diagnostico_puntaje IS NOT NULL, 1, 0) AS tiene_diagnostico
      FROM matricula m
      INNER JOIN usuario e ON e.id_usuario = m.id_estudiante
      INNER JOIN curso c ON c.id_curso = m.id_curso
      WHERE m.activo = 1
      ORDER BY m.anio_lectivo DESC, c.numero_grado ASC, m.id_matricula DESC
    `);
    return res.json({ matriculas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar matrículas.' });
  }
}

async function crearMatricula(req, res) {
  const conn = await pool.getConnection();
  try {
    const { id_estudiante, id_curso, anio_lectivo } = req.body;
    if (!id_estudiante || !id_curso) return res.status(400).json({ mensaje: 'Estudiante y curso son obligatorios.' });

    await conn.beginTransaction();
    const [estRows] = await conn.query(
      "SELECT id_usuario FROM usuario WHERE id_usuario = ? AND rol = 'estudiante' AND activo = 1",
      [id_estudiante]
    );
    if (!estRows.length) {
      await conn.rollback();
      return res.status(404).json({ mensaje: 'Estudiante no encontrado.' });
    }

    const anio = Number(anio_lectivo || new Date().getFullYear());
    const [mRes] = await conn.query(
      `INSERT INTO matricula (id_estudiante, id_curso, registrado_por, anio_lectivo, nota_curso, notas_materias_json, estado, activo)
       VALUES (?, ?, ?, ?, 0.00, '[]', 'activa', 1)`,
      [id_estudiante, Number(id_curso), req.usuario.id, anio]
    );
    await inicializarProgresoMatricula(conn, mRes.insertId, Number(id_curso));

    await conn.commit();
    return res.status(201).json({ mensaje: 'Matrícula creada exitosamente.', id_matricula: mRes.insertId });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'El estudiante ya está matriculado en ese curso y año lectivo.' });
    return res.status(500).json({ mensaje: 'Error al crear la matrícula.' });
  } finally {
    conn.release();
  }
}

async function promoverMatricula(req, res) {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { anio_lectivo } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.query(
      "SELECT * FROM matricula WHERE id_matricula = ? AND estado = 'activa' AND activo = 1 LIMIT 1",
      [id]
    );
    if (!rows.length) { await conn.rollback(); return res.status(404).json({ mensaje: 'Matrícula activa no encontrada.' }); }
    const actual = rows[0];
    const siguienteCurso = Number(actual.id_curso) + 1;
    if (siguienteCurso > 11) { await conn.rollback(); return res.status(400).json({ mensaje: 'El estudiante ya está en grado 11°.' }); }

    await conn.query("UPDATE matricula SET estado = 'promovida' WHERE id_matricula = ?", [id]);
    const nuevoAnio = Number(anio_lectivo || Number(actual.anio_lectivo) + 1);
    const [mRes] = await conn.query(
      `INSERT INTO matricula (id_estudiante, id_curso, registrado_por, anio_lectivo, nota_curso, notas_materias_json, estado, activo)
       VALUES (?, ?, ?, ?, 0.00, '[]', 'activa', 1)`,
      [actual.id_estudiante, siguienteCurso, req.usuario.id, nuevoAnio]
    );
    await inicializarProgresoMatricula(conn, mRes.insertId, siguienteCurso);

    await conn.commit();
    return res.json({
      mensaje: `Estudiante promovido al curso ${siguienteCurso}°. Ya puede presentar la encuesta diagnóstica comparativa.`,
      id_nueva_matricula: mRes.insertId,
      nuevo_curso: siguienteCurso,
    });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ya existe matrícula en el curso y año destino.' });
    return res.status(500).json({ mensaje: 'Error al promover matrícula.' });
  } finally {
    conn.release();
  }
}

async function reportesNotasYDiagnosticos(req, res) {
  try {
    const [notas] = await pool.query(`
      SELECT ev.id_evaluacion, ev.tipo, ev.num_intento, ev.porcentaje, ev.nota, ev.aprobado, ev.fecha_realizacion,
             CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS estudiante_nombre,
             c.nombre AS curso_nombre, mat.nombre AS materia_nombre, t.nombre_tema, s.nombre_subtema
      FROM evaluacion ev
      INNER JOIN matricula m ON m.id_matricula = ev.id_matricula
      INNER JOIN usuario e ON e.id_usuario = m.id_estudiante
      INNER JOIN curso c ON c.id_curso = m.id_curso
      INNER JOIN tema t ON t.id_tema = ev.id_tema
      INNER JOIN materia mat ON mat.id_materia = t.id_materia
      LEFT JOIN subtema s ON s.id_subtema = ev.id_subtema
      ORDER BY ev.fecha_realizacion DESC
    `);

    const [diagRows] = await pool.query(`
      SELECT m.id_matricula, m.id_estudiante, m.id_curso, m.anio_lectivo,
             m.diagnostico_puntaje AS puntaje_global, m.diagnostico_json,
             CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS estudiante_nombre,
             c.nombre AS curso_nombre, c.numero_grado
      FROM matricula m
      INNER JOIN usuario e ON e.id_usuario = m.id_estudiante
      INNER JOIN curso c ON c.id_curso = m.id_curso
      WHERE m.diagnostico_puntaje IS NOT NULL
      ORDER BY e.id_usuario, c.numero_grado ASC
    `);

    const diagnosticos = diagRows.map((d) => {
      const parsed = parseJsonSafe(d.diagnostico_json, {});
      return {
        id_matricula: d.id_matricula,
        estudiante_nombre: d.estudiante_nombre,
        curso_nombre: d.curso_nombre,
        anio_lectivo: d.anio_lectivo,
        puntaje_global: Number(d.puntaje_global || 0),
        aciertos_totales: Number(parsed.aciertos_totales || 0),
        total_preguntas: Number(parsed.total_preguntas || 15),
        resultados_materias: parsed.resultados_materias || [],
      };
    });

    return res.json({ notas, diagnosticos });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al generar reportes institucionales.' });
  }
}

module.exports = {
  dashboard,
  listarProfesores,
  crearProfesor,
  estadoProfesor,
  asignarProfesor,
  quitarAsignacion,
  listarEstudiantes,
  crearEstudiante,
  estadoEstudiante,
  listarMatriculas,
  crearMatricula,
  promoverMatricula,
  reportesNotasYDiagnosticos,
};

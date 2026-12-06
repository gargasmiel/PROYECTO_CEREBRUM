const pool = require('../config/db');
const { parseJsonSafe } = require('../utils/cuentaHelper');

async function obtenerAsignacionesDocente(idProfesor) {
  const [rows] = await pool.query(
    `SELECT pm.id_curso, pm.id_materia, c.nombre AS curso_nombre, m.nombre AS materia_nombre
     FROM profesor_materia pm
     INNER JOIN curso c ON c.id_curso = pm.id_curso
     INNER JOIN materia m ON m.id_materia = pm.id_materia
     WHERE pm.id_profesor = ?
     ORDER BY c.numero_grado ASC, m.id_materia ASC`,
    [idProfesor]
  );
  return rows.map((r) => ({
    ...r,
    id_asignacion: `${r.id_curso}-${r.id_materia}`,
  }));
}

async function profesorTieneAcceso(usuario, idCurso, idMateria) {
  if (usuario.rol === 'academia' || usuario.rol === 'admin') return true;
  if (usuario.rol !== 'profesor') return false;
  const [rows] = await pool.query(
    'SELECT 1 FROM profesor_materia WHERE id_profesor = ? AND id_curso = ? AND id_materia = ? LIMIT 1',
    [usuario.id, Number(idCurso), Number(idMateria)]
  );
  return rows.length > 0;
}

async function catalogos(req, res) {
  try {
    const [cursos] = await pool.query('SELECT * FROM curso WHERE activo = 1 ORDER BY numero_grado ASC');
    const [materias] = await pool.query('SELECT * FROM materia WHERE activo = 1 ORDER BY id_materia ASC');
    let asignaciones = [];
    if (req.usuario.rol === 'profesor') {
      asignaciones = await obtenerAsignacionesDocente(req.usuario.id);
    }
    return res.json({ cursos, materias, asignaciones });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar catálogos curriculares.' });
  }
}

async function listarMaterias(req, res) {
  try {
    const [materias] = await pool.query('SELECT * FROM materia ORDER BY id_materia ASC');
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
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe una materia con ese nombre.' });
    }
    return res.status(500).json({ mensaje: 'Error al crear materia.' });
  }
}

async function estadoMateria(req, res) {
  try {
    const { id } = req.params;
    const { activo } = req.body;
    await pool.query('UPDATE materia SET activo = ? WHERE id_materia = ?', [activo ? 1 : 0, id]);
    return res.json({ mensaje: 'Estado de materia actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado de la materia.' });
  }
}

async function listarCurriculo(req, res) {
  try {
    const { id_curso, id_materia } = req.query;

    let sql = `
      SELECT t.*, c.nombre AS curso_nombre, m.nombre AS materia_nombre
      FROM tema t
      INNER JOIN curso c ON c.id_curso = t.id_curso
      INNER JOIN materia m ON m.id_materia = t.id_materia
      WHERE t.activo = 1
    `;
    const params = [];
    if (id_curso) { sql += ' AND t.id_curso = ?'; params.push(Number(id_curso)); }
    if (id_materia) { sql += ' AND t.id_materia = ?'; params.push(Number(id_materia)); }
    sql += ' ORDER BY c.numero_grado, m.id_materia, t.orden ASC';

    let [temas] = await pool.query(sql, params);
    if (req.usuario.rol === 'profesor') {
      const asigs = await obtenerAsignacionesDocente(req.usuario.id);
      temas = temas.filter((t) => asigs.some((a) => Number(a.id_curso) === t.id_curso && Number(a.id_materia) === t.id_materia));
    }

    const temaIds = temas.map((t) => t.id_tema);
    let subtemas = [];

    if (temaIds.length > 0) {
      const [sRows] = await pool.query(
        `SELECT s.*,
                (SELECT COUNT(*) FROM pregunta p WHERE p.id_subtema = s.id_subtema AND p.uso = 'subtema' AND p.activo = 1) AS total_preguntas
         FROM subtema s WHERE s.id_tema IN (?) AND s.activo = 1 ORDER BY s.orden ASC`,
        [temaIds]
      );
      subtemas = sRows;
    }

    return res.json({ temas, subtemas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar la estructura curricular.' });
  }
}

async function crearTema(req, res) {
  try {
    const { id_curso, id_materia, nombre_tema, descripcion, orden, perlas_evaluacion } = req.body;
    if (!id_curso || !id_materia || !nombre_tema || !descripcion) {
      return res.status(400).json({ mensaje: 'Curso, materia, nombre y descripción del tema son obligatorios.' });
    }
    if (!(await profesorTieneAcceso(req.usuario, id_curso, id_materia))) {
      return res.status(403).json({ mensaje: 'No tienes asignación docente para este curso y materia.' });
    }

    let ordenFinal = Number(orden);
    if (!ordenFinal) {
      const [[mx]] = await pool.query(
        'SELECT COALESCE(MAX(orden), 0) + 1 AS sig FROM tema WHERE id_curso = ? AND id_materia = ?',
        [Number(id_curso), Number(id_materia)]
      );
      ordenFinal = mx.sig;
    }

    const [r] = await pool.query(
      `INSERT INTO tema (id_curso, id_materia, nombre_tema, descripcion, orden, perlas_evaluacion, creado_por, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [Number(id_curso), Number(id_materia), nombre_tema.trim(), descripcion.trim(), ordenFinal, Number(perlas_evaluacion || 25), req.usuario.id]
    );
    return res.status(201).json({ mensaje: 'Tema creado correctamente.', id_tema: r.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ya existe un tema con ese orden.' });
    return res.status(500).json({ mensaje: 'Error al crear tema.' });
  }
}

async function actualizarTema(req, res) {
  try {
    const { id } = req.params;
    const { nombre_tema, descripcion, perlas_evaluacion } = req.body;
    const [tRows] = await pool.query('SELECT * FROM tema WHERE id_tema = ?', [id]);
    if (!tRows.length) return res.status(404).json({ mensaje: 'Tema no encontrado.' });
    if (!(await profesorTieneAcceso(req.usuario, tRows[0].id_curso, tRows[0].id_materia))) {
      return res.status(403).json({ mensaje: 'Sin acceso a este tema.' });
    }
    await pool.query('UPDATE tema SET nombre_tema = ?, descripcion = ?, perlas_evaluacion = ? WHERE id_tema = ?', [
      nombre_tema.trim(), descripcion.trim(), Number(perlas_evaluacion || 25), id,
    ]);
    return res.json({ mensaje: 'Tema actualizado.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al actualizar tema.' });
  }
}

async function crearSubtema(req, res) {
  try {
    const { id_tema, nombre_subtema, descripcion, orden, perlas_recompensa } = req.body;
    const [tRows] = await pool.query('SELECT * FROM tema WHERE id_tema = ?', [id_tema]);
    if (!tRows.length) return res.status(404).json({ mensaje: 'Tema no encontrado.' });
    if (!(await profesorTieneAcceso(req.usuario, tRows[0].id_curso, tRows[0].id_materia))) {
      return res.status(403).json({ mensaje: 'Sin acceso a este tema.' });
    }
    let ordenFinal = Number(orden);
    if (!ordenFinal) {
      const [[mx]] = await pool.query('SELECT COALESCE(MAX(orden), 0) + 1 AS sig FROM subtema WHERE id_tema = ?', [id_tema]);
      ordenFinal = mx.sig;
    }
    const [r] = await pool.query(
      'INSERT INTO subtema (id_tema, nombre_subtema, descripcion, orden, perlas_recompensa, creado_por, activo) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [Number(id_tema), nombre_subtema.trim(), (descripcion || 'Subtema práctico evaluable.').trim(), ordenFinal, Number(perlas_recompensa || 10), req.usuario.id]
    );
    return res.status(201).json({ mensaje: 'Subtema creado correctamente.', id_subtema: r.insertId });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al crear subtema.' });
  }
}

// --- BIBLIOTECA ---
async function listarBiblioteca(req, res) {
  try {
    const { id_curso, id_materia } = req.query;
    let sql = `
      SELECT b.*, t.nombre_tema, t.id_curso, t.id_materia, c.nombre AS curso_nombre,
             m.nombre AS materia_nombre, s.nombre_subtema
      FROM biblioteca b
      INNER JOIN tema t ON t.id_tema = b.id_tema
      INNER JOIN curso c ON c.id_curso = t.id_curso
      INNER JOIN materia m ON m.id_materia = t.id_materia
      LEFT JOIN subtema s ON s.id_subtema = b.id_subtema
      WHERE b.activo = 1
    `;
    const params = [];
    if (id_curso) { sql += ' AND t.id_curso = ?'; params.push(Number(id_curso)); }
    if (id_materia) { sql += ' AND t.id_materia = ?'; params.push(Number(id_materia)); }
    sql += ' ORDER BY c.numero_grado, m.id_materia, t.orden, b.id_subtema IS NOT NULL, b.id_biblioteca DESC';
    let [entradas] = await pool.query(sql, params);
    if (req.usuario.rol === 'profesor') {
      const asigs = await obtenerAsignacionesDocente(req.usuario.id);
      entradas = entradas.filter((e) => asigs.some((a) => Number(a.id_curso) === e.id_curso && Number(a.id_materia) === e.id_materia));
    }
    return res.json({ entradas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar la biblioteca.' });
  }
}

async function crearBiblioteca(req, res) {
  try {
    const { id_tema, id_subtema, titulo, contenido_texto, tipo_recurso, url_recurso } = req.body;
    const [tRows] = await pool.query('SELECT * FROM tema WHERE id_tema = ?', [id_tema]);
    if (!tRows.length) return res.status(404).json({ mensaje: 'Tema no encontrado.' });
    if (!(await profesorTieneAcceso(req.usuario, tRows[0].id_curso, tRows[0].id_materia))) {
      return res.status(403).json({ mensaje: 'Sin acceso para publicar en este tema.' });
    }
    const [r] = await pool.query(
      `INSERT INTO biblioteca (id_tema, id_subtema, titulo, contenido_texto, tipo_recurso, url_recurso, creado_por, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [Number(id_tema), id_subtema ? Number(id_subtema) : null, titulo.trim(), contenido_texto.trim(), tipo_recurso || 'lectura', url_recurso || null, req.usuario.id]
    );
    return res.status(201).json({ mensaje: 'Contenido agregado a la Biblioteca.', id_biblioteca: r.insertId });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al crear entrada de biblioteca.' });
  }
}

async function desactivarBiblioteca(req, res) {
  try {
    await pool.query('UPDATE biblioteca SET activo = 0 WHERE id_biblioteca = ?', [req.params.id]);
    return res.json({ mensaje: 'Entrada de biblioteca desactivada.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al desactivar entrada.' });
  }
}

// --- PREGUNTAS UNIFICADAS ABCD (subtema, evaluacion_tema, diagnostico) ---
async function listarPreguntas(req, res) {
  try {
    const { id_curso, id_tema, id_subtema, uso } = req.query;
    let sql = `
      SELECT p.*, c.nombre AS curso_nombre, m.nombre AS materia_nombre, t.nombre_tema, s.nombre_subtema
      FROM pregunta p
      INNER JOIN curso c ON c.id_curso = p.id_curso
      INNER JOIN materia m ON m.id_materia = p.id_materia
      LEFT JOIN tema t ON t.id_tema = p.id_tema
      LEFT JOIN subtema s ON s.id_subtema = p.id_subtema
      WHERE p.activo = 1
    `;
    const params = [];
    if (id_curso) { sql += ' AND p.id_curso = ?'; params.push(Number(id_curso)); }
    if (id_tema) { sql += ' AND p.id_tema = ?'; params.push(Number(id_tema)); }
    if (id_subtema) { sql += ' AND p.id_subtema = ?'; params.push(Number(id_subtema)); }
    if (uso) {
      sql += ' AND p.uso = ?';
      params.push(uso);
    } else {
      sql += " AND p.uso IN ('subtema', 'evaluacion_tema')";
    }
    sql += ' ORDER BY p.id_pregunta DESC LIMIT 300';
    const [preguntas] = await pool.query(sql, params);
    return res.json({ preguntas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar preguntas ABCD.' });
  }
}

async function crearPregunta(req, res) {
  try {
    const {
      id_curso, id_materia, id_tema, id_subtema, uso, bloque_pool, enunciado,
      opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta, explicacion,
    } = req.body;

    if (!['A', 'B', 'C', 'D'].includes(respuesta_correcta)) {
      return res.status(400).json({ mensaje: 'La respuesta correcta debe ser A, B, C o D.' });
    }
    if (!enunciado || !opcion_a || !opcion_b || !opcion_c || !opcion_d) {
      return res.status(400).json({ mensaje: 'El enunciado y las cuatro opciones ABCD son obligatorios.' });
    }

    const usoFinal = ['subtema', 'evaluacion_tema', 'diagnostico'].includes(uso) ? uso : 'subtema';
    let cursoFinal = Number(id_curso);
    let materiaFinal = Number(id_materia);

    if (usoFinal !== 'diagnostico') {
      const [tRows] = await pool.query('SELECT * FROM tema WHERE id_tema = ?', [id_tema]);
      if (!tRows.length) return res.status(404).json({ mensaje: 'Tema no encontrado.' });
      cursoFinal = tRows[0].id_curso;
      materiaFinal = tRows[0].id_materia;
    }

    if (!(await profesorTieneAcceso(req.usuario, cursoFinal, materiaFinal))) {
      return res.status(403).json({ mensaje: 'Sin acceso para este curso y materia.' });
    }

    const [r] = await pool.query(
      `INSERT INTO pregunta
        (id_curso, id_materia, id_tema, id_subtema, uso, bloque_pool, enunciado, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta, explicacion, creado_por, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        cursoFinal,
        materiaFinal,
        usoFinal === 'diagnostico' ? null : Number(id_tema),
        usoFinal === 'subtema' ? Number(id_subtema) : null,
        usoFinal,
        Number(bloque_pool || 1),
        enunciado.trim(),
        opcion_a.trim(),
        opcion_b.trim(),
        opcion_c.trim(),
        opcion_d.trim(),
        respuesta_correcta,
        (explicacion || 'Pregunta ABCD registrada en CEREBRUM.').trim(),
        req.usuario.id,
      ]
    );
    return res.status(201).json({ mensaje: 'Pregunta ABCD registrada.', id_pregunta: r.insertId });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al registrar pregunta.' });
  }
}

async function desactivarPregunta(req, res) {
  try {
    await pool.query('UPDATE pregunta SET activo = 0 WHERE id_pregunta = ?', [req.params.id]);
    return res.json({ mensaje: 'Pregunta desactivada.' });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al desactivar pregunta.' });
  }
}

async function listarDiagnosticas(req, res) {
  req.query.uso = 'diagnostico';
  return listarPreguntas(req, res);
}

async function crearDiagnostica(req, res) {
  req.body.uso = 'diagnostico';
  return crearPregunta(req, res);
}

async function seguimientoEstudiantes(req, res) {
  try {
    const [estRows] = await pool.query(`
      SELECT m.id_matricula, m.id_curso, c.nombre AS curso_nombre, m.anio_lectivo,
             m.nota_curso, m.notas_materias_json, m.diagnostico_puntaje AS ultimo_diagnostico,
             e.id_usuario AS id_estudiante, CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS estudiante_nombre,
             e.correo, e.perlas_disponibles, e.racha_actual
      FROM matricula m
      INNER JOIN usuario e ON e.id_usuario = m.id_estudiante
      INNER JOIN curso c ON c.id_curso = m.id_curso
      WHERE m.estado = 'activa' AND m.activo = 1
      ORDER BY c.numero_grado, estudiante_nombre ASC
    `);

    let asigsDocente = [];
    let estudiantes = estRows.map((row) => ({
      ...row,
      notas_materias: parseJsonSafe(row.notas_materias_json, []),
    }));
    if (req.usuario.rol === 'profesor') {
      asigsDocente = await obtenerAsignacionesDocente(req.usuario.id);
      estudiantes = estudiantes.filter((e) => asigsDocente.some((a) => Number(a.id_curso) === e.id_curso));
    }

    const [notasRows] = await pool.query(`
      SELECT ev.id_evaluacion, m.id_curso, t.id_materia, ev.tipo, ev.num_intento, ev.porcentaje,
             ev.nota, ev.aprobado, ev.fecha_realizacion,
             mat.nombre AS materia_nombre, t.nombre_tema, s.nombre_subtema,
             CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS estudiante_nombre, c.nombre AS curso_nombre
      FROM evaluacion ev
      INNER JOIN matricula m ON m.id_matricula = ev.id_matricula
      INNER JOIN usuario e ON e.id_usuario = m.id_estudiante
      INNER JOIN curso c ON c.id_curso = m.id_curso
      INNER JOIN tema t ON t.id_tema = ev.id_tema
      INNER JOIN materia mat ON mat.id_materia = t.id_materia
      LEFT JOIN subtema s ON s.id_subtema = ev.id_subtema
      ORDER BY ev.fecha_realizacion DESC LIMIT 120
    `);

    const notas = req.usuario.rol === 'profesor'
      ? notasRows.filter((nr) => asigsDocente.some((a) => Number(a.id_curso) === nr.id_curso && Number(a.id_materia) === nr.id_materia))
      : notasRows;

    return res.json({ estudiantes, notas_recientes: notas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar seguimiento académico.' });
  }
}

module.exports = {
  catalogos,
  listarMaterias,
  crearMateria,
  estadoMateria,
  listarCurriculo,
  crearTema,
  actualizarTema,
  crearSubtema,
  listarBiblioteca,
  crearBiblioteca,
  desactivarBiblioteca,
  listarPreguntas,
  crearPregunta,
  desactivarPregunta,
  listarDiagnosticas,
  crearDiagnostica,
  seguimientoEstudiantes,
};

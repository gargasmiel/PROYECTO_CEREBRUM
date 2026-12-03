const pool = require('../config/db');
const { obtenerPerfilCompleto, parseJsonSafe } = require('../utils/cuentaHelper');
const {
  COSMETICOS_CATALOGO,
  COSMETICO_POR_CODIGO,
  LOGROS_SISTEMA,
} = require('../utils/catalogoGamificacion');

const LOGROS_MAP = new Map(LOGROS_SISTEMA.map((l) => [l.codigo, l]));
const CAMPOS_COSMETICO_VALIDOS = new Set([
  'avatar_equipado',
  'marco_equipado',
  'tema_perfil_equipado',
  'insignia_equipada',
]);

const getIdEst = (req) => req.usuario.id_estudiante || req.usuario.id_usuario || req.usuario.id;

async function obtenerMatriculaActiva(idEstudiante, conn = pool) {
  const [rows] = await conn.query(
    `SELECT m.*, c.numero_grado, c.nombre AS curso_nombre, c.nivel_escolar
     FROM matricula m
     INNER JOIN curso c ON c.id_curso = m.id_curso
     WHERE m.id_estudiante = ? AND m.estado = 'activa' AND m.activo = 1
     ORDER BY m.anio_lectivo DESC, m.id_matricula DESC LIMIT 1`,
    [idEstudiante]
  );
  return rows[0] || null;
}

async function otorgarPerlas(conn, idEstudiante, cantidad, tipo, descripcion) {
  if (!cantidad) return 0;
  const [[est]] = await conn.query(
    'SELECT perlas_disponibles, historial_perlas_json FROM usuario WHERE id_usuario = ? FOR UPDATE',
    [idEstudiante]
  );
  const nuevoSaldo = Math.max(0, Number(est.perlas_disponibles) + Number(cantidad));
  const historial = parseJsonSafe(est.historial_perlas_json, []);
  historial.unshift({
    tipo,
    cantidad: Number(cantidad),
    saldo: nuevoSaldo,
    descripcion,
    fecha: new Date().toISOString().slice(0, 10),
  });
  await conn.query(
    'UPDATE usuario SET perlas_disponibles = ?, historial_perlas_json = ? WHERE id_usuario = ?',
    [nuevoSaldo, JSON.stringify(historial.slice(0, 40)), idEstudiante]
  );
  return nuevoSaldo;
}

async function verificarLogro(conn, idEstudiante, codigo) {
  const logro = LOGROS_MAP.get(codigo);
  if (!logro) return 0;
  const [[est]] = await conn.query('SELECT logros_json FROM usuario WHERE id_usuario = ? FOR UPDATE', [idEstudiante]);
  const logros = parseJsonSafe(est.logros_json, []);
  if (logros.includes(codigo)) return 0;
  logros.push(codigo);
  await conn.query('UPDATE usuario SET logros_json = ? WHERE id_usuario = ?', [JSON.stringify(logros), idEstudiante]);
  await otorgarPerlas(conn, idEstudiante, logro.recompensa_perlas, 'logro', `Logro: ${logro.nombre}`);
  return logro.recompensa_perlas;
}

async function recalcularNotasJerarquia(conn, idMatricula, idTema) {
  const [subtemas] = await conn.query(
    'SELECT id_subtema, nombre_subtema, orden FROM subtema WHERE id_tema = ? AND activo = 1 ORDER BY orden ASC',
    [idTema]
  );

  const [subStatsRows] = await conn.query(
    `SELECT id_subtema,
            MAX(num_intento) AS num_intento,
            MAX(porcentaje) AS mejor_porcentaje,
            MAX(nota) AS nota_subtema,
            MAX(aprobado) AS aprobado
     FROM evaluacion
     WHERE id_matricula = ? AND id_tema = ? AND tipo = 'subtema' AND id_subtema IS NOT NULL
     GROUP BY id_subtema`,
    [idMatricula, idTema]
  );
  const subStats = new Map(subStatsRows.map((r) => [r.id_subtema, r]));

  const [[evalTemaStats]] = await conn.query(
    `SELECT COUNT(*) AS num_intentos_eval,
            COALESCE(MAX(nota), 0) AS nota_evaluacion,
            COALESCE(MAX(aprobado), 0) AS evaluacion_aprobada
     FROM evaluacion
     WHERE id_matricula = ? AND id_tema = ? AND tipo = 'evaluacion_tema'`,
    [idMatricula, idTema]
  );

  const notasSubtemas = subtemas.map((s) => {
    const st = subStats.get(s.id_subtema);
    return {
      id_subtema: s.id_subtema,
      nombre_subtema: s.nombre_subtema,
      num_intento: st ? Number(st.num_intento) : 0,
      mejor_porcentaje: st ? Number(st.mejor_porcentaje) : 0,
      nota_subtema: st ? Number(st.nota_subtema) : 0,
      aprobado: st ? Number(st.aprobado) === 1 : false,
    };
  });

  const subtemasCompletados = notasSubtemas.length > 0 && notasSubtemas.every((s) => s.aprobado) ? 1 : 0;
  const numIntentosEval = Number(evalTemaStats?.num_intentos_eval || 0);
  const notaEvaluacion = Number(evalTemaStats?.nota_evaluacion || 0);
  const evalAprobada = Number(evalTemaStats?.evaluacion_aprobada || 0);

  const componentesTema = notasSubtemas.filter((s) => s.nota_subtema > 0).map((s) => s.nota_subtema);
  if (numIntentosEval > 0) componentesTema.push(notaEvaluacion);
  const notaTema = componentesTema.length
    ? Number((componentesTema.reduce((acc, v) => acc + v, 0) / componentesTema.length).toFixed(2))
    : 0;

  await conn.query(
    `UPDATE progreso_tema
     SET subtemas_completados = GREATEST(subtemas_completados, ?),
         evaluacion_aprobada = GREATEST(evaluacion_aprobada, ?),
         num_intentos_eval = ?,
         nota_evaluacion = ?,
         nota_tema = ?,
         notas_subtemas_json = ?,
         fecha_actualizacion = NOW()
     WHERE id_matricula = ? AND id_tema = ?`,
    [
      subtemasCompletados,
      evalAprobada,
      numIntentosEval,
      notaEvaluacion,
      notaTema,
      JSON.stringify(notasSubtemas),
      idMatricula,
      idTema,
    ]
  );

  const [matRows] = await conn.query(
    `SELECT m.id_materia, m.nombre,
            ROUND(COALESCE(AVG(ev.nota), 0), 2) AS nota_materia,
            ROUND(COALESCE(AVG(ev.porcentaje), 0), 2) AS porcentaje_promedio,
            COUNT(ev.id_evaluacion) AS total_evaluaciones
     FROM materia m
     LEFT JOIN tema t ON t.id_materia = m.id_materia
     LEFT JOIN evaluacion ev ON ev.id_tema = t.id_tema AND ev.id_matricula = ?
     WHERE m.activo = 1
     GROUP BY m.id_materia, m.nombre
     ORDER BY m.id_materia ASC`,
    [idMatricula]
  );

  const [[avgCurso]] = await conn.query(
    'SELECT ROUND(COALESCE(AVG(nota), 0), 2) AS prom FROM evaluacion WHERE id_matricula = ?',
    [idMatricula]
  );

  const notasMaterias = matRows.map((r) => ({
    id_materia: r.id_materia,
    nombre: r.nombre,
    nota_materia: Number(r.nota_materia || 0),
    porcentaje_promedio: Number(r.porcentaje_promedio || 0),
    total_evaluaciones: Number(r.total_evaluaciones || 0),
  }));

  await conn.query(
    'UPDATE matricula SET nota_curso = ?, notas_materias_json = ? WHERE id_matricula = ?',
    [avgCurso.prom || 0, JSON.stringify(notasMaterias), idMatricula]
  );

  return { notaTema, notasSubtemas, notaCurso: Number(avgCurso.prom || 0) };
}

async function actualizarRacha(conn, idEstudiante) {
  const [[est]] = await conn.query('SELECT racha_actual, ultima_actividad FROM usuario WHERE id_usuario = ?', [idEstudiante]);
  const hoy = new Date().toISOString().slice(0, 10);
  const ultima = est.ultima_actividad ? new Date(est.ultima_actividad).toISOString().slice(0, 10) : null;
  let nuevaRacha = Number(est.racha_actual || 0);
  if (!ultima) nuevaRacha = 1;
  else if (ultima !== hoy) {
    const diffDias = Math.round((new Date(hoy) - new Date(ultima)) / 86400000);
    nuevaRacha = diffDias === 1 ? nuevaRacha + 1 : 1;
  }
  await conn.query('UPDATE usuario SET racha_actual = ?, ultima_actividad = ? WHERE id_usuario = ?', [
    nuevaRacha, hoy, idEstudiante,
  ]);
  if (nuevaRacha >= 3) await verificarLogro(conn, idEstudiante, 'racha_3');
}

async function dashboard(req, res) {
  try {
    const idEst = getIdEst(req);
    const perfil = await obtenerPerfilCompleto(req.usuario);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.json({ perfil, matricula: null, estadisticas: {}, diagnostico_pendiente: false });

    mat.notas_materias = parseJsonSafe(mat.notas_materias_json, []);
    const diagActual = mat.diagnostico_puntaje !== null ? parseJsonSafe(mat.diagnostico_json, null) : null;

    const [[stats]] = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM progreso_tema pt WHERE pt.id_matricula = ? AND pt.tema_visto_biblioteca = 1) AS temas_vistos,
         (SELECT COUNT(*) FROM progreso_tema pt WHERE pt.id_matricula = ? AND pt.evaluacion_aprobada = 1) AS temas_aprobados,
         (SELECT COUNT(DISTINCT ev.id_subtema) FROM evaluacion ev WHERE ev.id_matricula = ? AND ev.tipo = 'subtema' AND ev.aprobado = 1) AS subtemas_aprobados,
         (SELECT COUNT(*) FROM evaluacion ev WHERE ev.id_matricula = ?) AS total_evaluaciones`,
      [mat.id_matricula, mat.id_matricula, mat.id_matricula, mat.id_matricula]
    );

    const [ultimasNotas] = await pool.query(
      `SELECT ev.*, m.nombre AS materia_nombre, t.nombre_tema, s.nombre_subtema
       FROM evaluacion ev
       INNER JOIN tema t ON t.id_tema = ev.id_tema
       INNER JOIN materia m ON m.id_materia = t.id_materia
       LEFT JOIN subtema s ON s.id_subtema = ev.id_subtema
       WHERE ev.id_matricula = ?
       ORDER BY ev.fecha_realizacion DESC LIMIT 6`,
      [mat.id_matricula]
    );

    return res.json({
      perfil,
      matricula: mat,
      estadisticas: stats,
      diagnostico_pendiente: mat.diagnostico_puntaje === null,
      diagnostico_actual: diagActual,
      ultimas_notas: ultimasNotas,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar el panel estudiantil.' });
  }
}

async function obtenerDiagnostico(req, res) {
  try {
    const idEst = getIdEst(req);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.status(400).json({ mensaje: 'No tienes una matrícula activa asignada.' });

    const diagActual = mat.diagnostico_puntaje !== null
      ? {
          id_matricula: mat.id_matricula,
          puntaje_global: Number(mat.diagnostico_puntaje),
          ...parseJsonSafe(mat.diagnostico_json, {}),
        }
      : null;

    let preguntas = [];
    if (!diagActual) {
      const [pRows] = await pool.query(
        `SELECT p.id_pregunta, p.id_materia, m.nombre AS materia_nombre,
                p.enunciado, p.opcion_a, p.opcion_b, p.opcion_c, p.opcion_d
         FROM pregunta p
         INNER JOIN materia m ON m.id_materia = p.id_materia
         WHERE p.id_curso = ? AND p.uso = 'diagnostico' AND p.activo = 1
         ORDER BY p.id_materia ASC, p.id_pregunta ASC
         LIMIT 15`,
        [mat.id_curso]
      );
      preguntas = pRows;
    }

    const [histRows] = await pool.query(
      `SELECT m.id_matricula, m.id_curso, m.anio_lectivo, m.diagnostico_puntaje AS puntaje_global, m.diagnostico_json,
              c.nombre AS curso_nombre, c.numero_grado
       FROM matricula m
       INNER JOIN curso c ON c.id_curso = m.id_curso
       WHERE m.id_estudiante = ? AND m.diagnostico_puntaje IS NOT NULL AND m.activo = 1
       ORDER BY c.numero_grado ASC, m.anio_lectivo ASC`,
      [idEst]
    );

    const historico = histRows.map((h) => {
      const parsed = parseJsonSafe(h.diagnostico_json, {});
      return {
        id_matricula: h.id_matricula,
        curso_nombre: h.curso_nombre,
        anio_lectivo: h.anio_lectivo,
        puntaje_global: Number(h.puntaje_global || 0),
        aciertos_totales: Number(parsed.aciertos_totales || 0),
        total_preguntas: Number(parsed.total_preguntas || 15),
        resultados_materias: parsed.resultados_materias || [],
      };
    });

    let comparativo = null;
    if (historico.length >= 2) {
      const prev = historico[historico.length - 2];
      const curr = historico[historico.length - 1];
      const prevMap = new Map(prev.resultados_materias.map((r) => [Number(r.id_materia), r]));
      const currMap = new Map(curr.resultados_materias.map((r) => [Number(r.id_materia), r]));
      const idsMaterias = Array.from(new Set([...prevMap.keys(), ...currMap.keys()]));

      const deltasMaterias = idsMaterias.map((idMat) => {
        const p = prevMap.get(idMat);
        const c = currMap.get(idMat);
        const pVal = Number(p?.porcentaje || 0);
        const cVal = Number(c?.porcentaje || 0);
        return {
          id_materia: idMat,
          nombre: c?.nombre || p?.nombre || `Materia ${idMat}`,
          porcentaje_anterior: pVal,
          porcentaje_actual: cVal,
          delta: Number((cVal - pVal).toFixed(2)),
        };
      });

      comparativo = {
        curso_anterior: prev.curso_nombre,
        curso_actual: curr.curso_nombre,
        delta_global: Number((Number(curr.puntaje_global) - Number(prev.puntaje_global)).toFixed(2)),
        deltas_materias: deltasMaterias,
      };
    }

    return res.json({
      matricula: mat,
      realizado: Boolean(diagActual),
      diagnostico_actual: diagActual,
      preguntas,
      historico,
      comparativo,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar la encuesta diagnóstica.' });
  }
}

async function responderDiagnostico(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const { respuestas } = req.body;
    const mat = await obtenerMatriculaActiva(idEst, conn);
    if (!mat) return res.status(400).json({ mensaje: 'No tienes una matrícula activa.' });

    await conn.beginTransaction();
    if (mat.diagnostico_puntaje !== null) {
      await conn.rollback();
      return res.status(400).json({ mensaje: 'Ya presentaste la encuesta diagnóstica para este curso.' });
    }

    const [banco] = await conn.query(
      `SELECT p.id_pregunta, p.id_materia, m.nombre AS materia_nombre, p.enunciado, p.respuesta_correcta
       FROM pregunta p
       INNER JOIN materia m ON m.id_materia = p.id_materia
       WHERE p.id_curso = ? AND p.uso = 'diagnostico' AND p.activo = 1`,
      [mat.id_curso]
    );
    const mapa = new Map(banco.map((b) => [b.id_pregunta, b]));

    const conteo = new Map();
    let aciertosTotales = 0;
    const detalle = [];

    for (const r of (respuestas || [])) {
      const idPreg = Number(r.id_pregunta || r.id_pregunta_diag);
      const preg = mapa.get(idPreg);
      if (!preg) continue;
      const correcta = String(r.opcion || '').toUpperCase() === preg.respuesta_correcta;
      if (!conteo.has(preg.id_materia)) {
        conteo.set(preg.id_materia, { id_materia: preg.id_materia, nombre: preg.materia_nombre, aciertos: 0, total: 0 });
      }
      const statMat = conteo.get(preg.id_materia);
      statMat.total += 1;
      if (correcta) {
        statMat.aciertos += 1;
        aciertosTotales += 1;
      }
      detalle.push({
        id_pregunta: preg.id_pregunta,
        id_materia: preg.id_materia,
        materia: preg.materia_nombre,
        seleccionada: r.opcion,
        correcta: preg.respuesta_correcta,
        es_correcta: correcta,
      });
    }

    const totalResp = detalle.length || 15;
    const puntajeGlobal = Number(((aciertosTotales / totalResp) * 100).toFixed(2));
    const resultadosMaterias = Array.from(conteo.values()).map((c) => ({
      ...c,
      porcentaje: c.total > 0 ? Number(((c.aciertos / c.total) * 100).toFixed(2)) : 0,
    }));

    const diagObj = {
      aciertos_totales: aciertosTotales,
      total_preguntas: totalResp,
      puntaje_global: puntajeGlobal,
      fecha_realizacion: new Date().toISOString().slice(0, 19).replace('T', ' '),
      resultados_materias: resultadosMaterias,
      respuestas: detalle,
    };

    await conn.query(
      'UPDATE matricula SET diagnostico_puntaje = ?, diagnostico_json = ? WHERE id_matricula = ?',
      [puntajeGlobal, JSON.stringify(diagObj), mat.id_matricula]
    );

    const perlasLogro = await verificarLogro(conn, idEst, 'diagnostico');
    await conn.commit();

    return res.status(201).json({
      mensaje: 'Encuesta diagnóstica registrada exitosamente.',
      aciertos_totales: aciertosTotales,
      total_preguntas: totalResp,
      puntaje_global: puntajeGlobal,
      resultados_materias: resultadosMaterias,
      perlas_ganadas: perlasLogro,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al guardar la encuesta diagnóstica.' });
  } finally {
    conn.release();
  }
}

async function listarMaterias(req, res) {
  try {
    const idEst = getIdEst(req);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.json({ matricula: null, materias: [] });

    const [materias] = await pool.query(
      `SELECT m.*,
              (SELECT COUNT(*) FROM tema t WHERE t.id_curso = ? AND t.id_materia = m.id_materia AND t.activo = 1) AS total_temas,
              (SELECT COUNT(*) FROM tema t
               INNER JOIN progreso_tema pt ON pt.id_tema = t.id_tema AND pt.id_matricula = ?
               WHERE t.id_curso = ? AND t.id_materia = m.id_materia AND t.activo = 1 AND pt.evaluacion_aprobada = 1) AS temas_aprobados,
              (SELECT ROUND(AVG(ev.nota), 2)
               FROM evaluacion ev
               INNER JOIN tema t ON t.id_tema = ev.id_tema
               WHERE ev.id_matricula = ? AND t.id_materia = m.id_materia) AS promedio_materia
       FROM materia m
       WHERE m.activo = 1
       ORDER BY m.id_materia ASC`,
      [mat.id_curso, mat.id_matricula, mat.id_curso, mat.id_matricula]
    );
    return res.json({ matricula: mat, materias });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar materias.' });
  }
}

async function obtenerRutaMateria(req, res) {
  try {
    const idEst = getIdEst(req);
    const idMateria = Number(req.params.idMateria);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    const [mRows] = await pool.query('SELECT * FROM materia WHERE id_materia = ? LIMIT 1', [idMateria]);
    if (!mRows.length) return res.status(404).json({ mensaje: 'Materia no encontrada.' });

    const [temas] = await pool.query(
      'SELECT * FROM tema WHERE id_curso = ? AND id_materia = ? AND activo = 1 ORDER BY orden ASC',
      [mat.id_curso, idMateria]
    );

    if (temas.length > 0) {
      await pool.query(
        "INSERT IGNORE INTO progreso_tema (id_matricula, id_tema, tema_visto_biblioteca, desbloqueado, notas_subtemas_json) VALUES (?, ?, 0, 1, '[]')",
        [mat.id_matricula, temas[0].id_tema]
      );
    }

    const temaIds = temas.map((t) => t.id_tema);
    let subtemas = [];
    let progTemas = [];
    const subStats = new Map();
    const evalPreguntasCount = {};

    if (temaIds.length > 0) {
      const [pt] = await pool.query('SELECT * FROM progreso_tema WHERE id_matricula = ? AND id_tema IN (?)', [mat.id_matricula, temaIds]);
      progTemas = pt;

      const [sRows] = await pool.query(
        `SELECT s.*,
                (SELECT COUNT(*) FROM pregunta p WHERE p.id_subtema = s.id_subtema AND p.uso = 'subtema' AND p.activo = 1) AS total_preguntas
         FROM subtema s WHERE s.id_tema IN (?) AND s.activo = 1 ORDER BY s.orden ASC`,
        [temaIds]
      );
      subtemas = sRows;

      const [epRows] = await pool.query(
        "SELECT id_tema, COUNT(*) AS cnt FROM pregunta WHERE id_tema IN (?) AND uso = 'evaluacion_tema' AND activo = 1 GROUP BY id_tema",
        [temaIds]
      );
      for (const r of epRows) evalPreguntasCount[r.id_tema] = r.cnt;

      const [evStats] = await pool.query(
        `SELECT id_subtema,
                COUNT(*) AS intentos_realizados,
                MAX(num_intento) AS num_intento,
                MAX(aprobado) AS aprobado,
                MAX(porcentaje) AS mejor_porcentaje,
                MAX(nota) AS nota_subtema
         FROM evaluacion
         WHERE id_matricula = ? AND tipo = 'subtema' AND id_subtema IS NOT NULL
         GROUP BY id_subtema`,
        [mat.id_matricula]
      );
      for (const s of evStats) subStats.set(s.id_subtema, s);
    }

    const ptMap = new Map(progTemas.map((x) => [x.id_tema, x]));

    const temasArmados = temas.map((t, tIdx) => {
      const pt = ptMap.get(t.id_tema) || {
        tema_visto_biblioteca: 0,
        desbloqueado: tIdx === 0 ? 1 : 0,
        subtemas_completados: 0,
        evaluacion_aprobada: 0,
        num_intentos_eval: 0,
        nota_evaluacion: 0,
        nota_tema: 0,
        notas_subtemas_json: null,
      };
      const notasSubsGuardadas = parseJsonSafe(pt.notas_subtemas_json, []);
      const notasSubMap = new Map(notasSubsGuardadas.map((ns) => [Number(ns.id_subtema), ns]));

      const subsDelTema = subtemas.filter((s) => s.id_tema === t.id_tema);
      let anteriorAprobado = Number(pt.desbloqueado) === 1 && Number(pt.tema_visto_biblioteca) === 1;
      let todosSubtemasAprobados = subsDelTema.length > 0;

      const subtemasArmados = subsDelTema.map((s) => {
        const st = subStats.get(s.id_subtema);
        const guardada = notasSubMap.get(s.id_subtema);
        const aprobado = st ? Number(st.aprobado) === 1 : Boolean(guardada?.aprobado);
        const desbloqueado = Number(pt.tema_visto_biblioteca) === 1 && anteriorAprobado;
        anteriorAprobado = aprobado;
        if (!aprobado) todosSubtemasAprobados = false;
        return {
          ...s,
          desbloqueado,
          aprobado,
          mejor_porcentaje: st ? Number(st.mejor_porcentaje) : Number(guardada?.mejor_porcentaje || 0),
          nota_subtema: st ? Number(st.nota_subtema) : Number(guardada?.nota_subtema || 0),
          intentos_realizados: st ? Number(st.intentos_realizados) : Number(guardada?.num_intento || 0),
          num_intento: st ? Number(st.num_intento) : Number(guardada?.num_intento || 0),
        };
      });

      return {
        ...t,
        desbloqueado: Number(pt.desbloqueado) === 1,
        tema_visto_biblioteca: Number(pt.tema_visto_biblioteca) === 1,
        subtemas_completados: todosSubtemasAprobados || Number(pt.subtemas_completados) === 1,
        evaluacion_aprobada: Number(pt.evaluacion_aprobada) === 1,
        num_intentos_eval: Number(pt.num_intentos_eval || 0),
        mejor_porcentaje_eval: Number((Number(pt.nota_evaluacion || 0) * 20).toFixed(2)),
        nota_evaluacion: Number(pt.nota_evaluacion || 0),
        nota_tema: Number(pt.nota_tema || 0),
        preguntas_eval_disponibles: evalPreguntasCount[t.id_tema] || 0,
        subtemas: subtemasArmados,
      };
    });

    return res.json({ matricula: mat, materia: mRows[0], temas: temasArmados });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar la ruta académica.' });
  }
}

async function obtenerBiblioteca(req, res) {
  try {
    const idEst = getIdEst(req);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.json({ matricula: null, entradas: [] });

    const { id_materia, id_tema } = req.query;
    let sql = `
      SELECT b.*, t.nombre_tema, t.orden AS tema_orden, t.id_materia,
             m.nombre AS materia_nombre, s.nombre_subtema,
             COALESCE(pt.tema_visto_biblioteca, 0) AS tema_visto_biblioteca,
             COALESCE(pt.desbloqueado, IF(t.orden = 1, 1, 0)) AS tema_desbloqueado
      FROM biblioteca b
      INNER JOIN tema t ON t.id_tema = b.id_tema
      INNER JOIN materia m ON m.id_materia = t.id_materia
      LEFT JOIN subtema s ON s.id_subtema = b.id_subtema
      LEFT JOIN progreso_tema pt ON pt.id_tema = t.id_tema AND pt.id_matricula = ?
      WHERE t.id_curso = ? AND b.activo = 1 AND t.activo = 1
    `;
    const params = [mat.id_matricula, mat.id_curso];
    if (id_materia) { sql += ' AND t.id_materia = ?'; params.push(Number(id_materia)); }
    if (id_tema) { sql += ' AND t.id_tema = ?'; params.push(Number(id_tema)); }
    sql += ' ORDER BY m.id_materia ASC, t.orden ASC, b.id_subtema IS NOT NULL ASC, b.id_biblioteca ASC';

    const [entradas] = await pool.query(sql, params);
    return res.json({ matricula: mat, entradas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar la Biblioteca.' });
  }
}

async function marcarTemaVisto(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const idTema = Number(req.params.idTema);
    const mat = await obtenerMatriculaActiva(idEst, conn);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    await conn.beginTransaction();
    const [tRows] = await conn.query(
      'SELECT * FROM tema WHERE id_tema = ? AND id_curso = ? AND activo = 1',
      [idTema, mat.id_curso]
    );
    if (!tRows.length) {
      await conn.rollback();
      return res.status(404).json({ mensaje: 'Tema no encontrado para tu curso.' });
    }

    await conn.query(
      `INSERT INTO progreso_tema (id_matricula, id_tema, tema_visto_biblioteca, fecha_visto_biblioteca, desbloqueado, notas_subtemas_json)
       VALUES (?, ?, 1, NOW(), 1, '[]')
       ON DUPLICATE KEY UPDATE tema_visto_biblioteca = 1, fecha_visto_biblioteca = COALESCE(fecha_visto_biblioteca, NOW()), desbloqueado = 1`,
      [mat.id_matricula, idTema]
    );

    const perlasLogro = await verificarLogro(conn, idEst, 'biblioteca');
    await conn.commit();

    return res.json({
      mensaje: 'Tema marcado como visto en Biblioteca. ¡Subtemas desbloqueados!',
      perlas_ganadas: perlasLogro,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al marcar el tema como visto.' });
  } finally {
    conn.release();
  }
}

async function iniciarSubtema(req, res) {
  try {
    const idEst = getIdEst(req);
    const idSubtema = Number(req.params.idSubtema);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    const [sRows] = await pool.query(
      `SELECT s.*, t.nombre_tema, t.id_materia, t.id_curso
       FROM subtema s
       INNER JOIN tema t ON t.id_tema = s.id_tema
       WHERE s.id_subtema = ? AND t.id_curso = ? AND s.activo = 1`,
      [idSubtema, mat.id_curso]
    );
    if (!sRows.length) return res.status(404).json({ mensaje: 'Subtema no encontrado.' });
    const subtema = sRows[0];

    const [pt] = await pool.query(
      'SELECT tema_visto_biblioteca FROM progreso_tema WHERE id_matricula = ? AND id_tema = ?',
      [mat.id_matricula, subtema.id_tema]
    );
    if (!pt.length || Number(pt[0].tema_visto_biblioteca) !== 1) {
      return res.status(403).json({ mensaje: 'Debes marcar este tema como visto en la Biblioteca antes de iniciar.' });
    }

    const [[cntRow]] = await pool.query(
      "SELECT COUNT(*) AS intentos FROM evaluacion WHERE id_matricula = ? AND id_subtema = ? AND tipo = 'subtema'",
      [mat.id_matricula, idSubtema]
    );
    const intentosPrevios = Number(cntRow.intentos || 0);
    const bloque = (intentosPrevios % 3) + 1;

    let [preguntas] = await pool.query(
      `SELECT id_pregunta, enunciado, opcion_a, opcion_b, opcion_c, opcion_d
       FROM pregunta WHERE id_subtema = ? AND uso = 'subtema' AND bloque_pool = ? AND activo = 1
       ORDER BY id_pregunta ASC LIMIT 10`,
      [idSubtema, bloque]
    );
    if (preguntas.length === 0) {
      const [fallback] = await pool.query(
        "SELECT id_pregunta, enunciado, opcion_a, opcion_b, opcion_c, opcion_d FROM pregunta WHERE id_subtema = ? AND uso = 'subtema' AND activo = 1 ORDER BY id_pregunta ASC LIMIT 10",
        [idSubtema]
      );
      preguntas = fallback;
    }

    if (preguntas.length === 0) {
      return res.status(400).json({ mensaje: 'Este subtema aún no tiene preguntas ABCD cargadas.' });
    }

    return res.json({ subtema, bloque_usado: bloque, numero_intento: intentosPrevios + 1, preguntas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al iniciar la práctica del subtema.' });
  }
}

async function enviarSubtema(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const idSubtema = Number(req.params.idSubtema);
    const { respuestas, bloque_usado, tiempo_estudio_seg } = req.body;
    const mat = await obtenerMatriculaActiva(idEst, conn);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    await conn.beginTransaction();
    const [sRows] = await conn.query(
      `SELECT s.*, t.id_materia, t.nombre_tema
       FROM subtema s
       INNER JOIN tema t ON t.id_tema = s.id_tema
       WHERE s.id_subtema = ? AND t.id_curso = ? LIMIT 1`,
      [idSubtema, mat.id_curso]
    );
    if (!sRows.length) { await conn.rollback(); return res.status(404).json({ mensaje: 'Subtema no encontrado.' }); }
    const subtema = sRows[0];

    const ids = (respuestas || []).map((r) => Number(r.id_pregunta)).filter(Boolean);
    if (!ids.length) { await conn.rollback(); return res.status(400).json({ mensaje: 'No se recibieron respuestas.' }); }

    const [banco] = await conn.query('SELECT id_pregunta, enunciado, respuesta_correcta, explicacion FROM pregunta WHERE id_pregunta IN (?)', [ids]);
    const mapa = new Map(banco.map((b) => [b.id_pregunta, b]));

    let aciertos = 0;
    const detalle = [];
    for (const r of respuestas) {
      const p = mapa.get(Number(r.id_pregunta));
      if (!p) continue;
      const sel = String(r.opcion || '').toUpperCase();
      const ok = sel === p.respuesta_correcta;
      if (ok) aciertos += 1;
      detalle.push({
        id_pregunta: p.id_pregunta,
        enunciado: p.enunciado,
        seleccionada: sel,
        correcta: p.respuesta_correcta,
        es_correcta: ok,
        explicacion: p.explicacion,
      });
    }

    const totalPreguntas = detalle.length;
    const porcentaje = Number(((aciertos / totalPreguntas) * 100).toFixed(2));
    const nota = Number((porcentaje / 20).toFixed(2));
    const aprobado = porcentaje >= 80 ? 1 : 0;

    const [[prev]] = await conn.query(
      "SELECT COUNT(*) AS intentos, COALESCE(MAX(aprobado), 0) AS ya_aprobado FROM evaluacion WHERE id_matricula = ? AND id_subtema = ? AND tipo = 'subtema'",
      [mat.id_matricula, idSubtema]
    );
    const numIntento = Number(prev.intentos || 0) + 1;

    let perlasGanadas = 0;
    if (aprobado && Number(prev.ya_aprobado) === 0) {
      perlasGanadas += Number(subtema.perlas_recompensa || 10);
      await otorgarPerlas(conn, idEst, perlasGanadas, 'subtema_aprobado', `Subtema aprobado: ${subtema.nombre_subtema}`);
    }

    await conn.query(
      `INSERT INTO evaluacion
        (id_matricula, id_tema, id_subtema, tipo, num_intento, bloque_usado,
         aciertos, total_preguntas, porcentaje, nota, aprobado, perlas_ganadas, tiempo_estudio_seg, respuestas_json)
       VALUES (?, ?, ?, 'subtema', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        mat.id_matricula, subtema.id_tema, idSubtema,
        numIntento, Number(bloque_usado || 1), aciertos, totalPreguntas, porcentaje, nota,
        aprobado, perlasGanadas, Number(tiempo_estudio_seg || 60), JSON.stringify(detalle),
      ]
    );

    if (aprobado) {
      perlasGanadas += await verificarLogro(conn, idEst, 'primer_subtema');
    }

    const resumen = await recalcularNotasJerarquia(conn, mat.id_matricula, subtema.id_tema);
    await actualizarRacha(conn, idEst);
    await conn.commit();

    return res.json({
      mensaje: aprobado ? '¡Felicitaciones! Aprobaste el subtema con >= 80%.' : 'No alcanzaste el 80% mínimo. ¡Inténtalo nuevamente!',
      num_intento: numIntento,
      aciertos,
      total_preguntas: totalPreguntas,
      porcentaje,
      nota,
      aprobado: Boolean(aprobado),
      perlas_ganadas: perlasGanadas,
      nota_tema: resumen.notaTema,
      nota_curso: resumen.notaCurso,
      detalle,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al calificar el intento.' });
  } finally {
    conn.release();
  }
}

async function iniciarEvaluacionTema(req, res) {
  try {
    const idEst = getIdEst(req);
    const idTema = Number(req.params.idTema);
    const mat = await obtenerMatriculaActiva(idEst);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    const [tRows] = await pool.query('SELECT * FROM tema WHERE id_tema = ? AND id_curso = ? AND activo = 1', [idTema, mat.id_curso]);
    if (!tRows.length) return res.status(404).json({ mensaje: 'Tema no encontrado.' });

    const [ptRows] = await pool.query('SELECT * FROM progreso_tema WHERE id_matricula = ? AND id_tema = ?', [mat.id_matricula, idTema]);
    if (!ptRows.length || Number(ptRows[0].subtemas_completados) !== 1) {
      return res.status(403).json({ mensaje: 'Debes aprobar todos los subtemas con >= 80% antes de la evaluación final del tema.' });
    }

    const [[cntRow]] = await pool.query(
      "SELECT COUNT(*) AS intentos FROM evaluacion WHERE id_matricula = ? AND id_tema = ? AND tipo = 'evaluacion_tema'",
      [mat.id_matricula, idTema]
    );

    const [preguntas] = await pool.query(
      "SELECT id_pregunta, enunciado, opcion_a, opcion_b, opcion_c, opcion_d FROM pregunta WHERE id_tema = ? AND uso = 'evaluacion_tema' AND activo = 1 ORDER BY id_pregunta ASC LIMIT 10",
      [idTema]
    );
    if (!preguntas.length) return res.status(400).json({ mensaje: 'Este tema aún no tiene preguntas de evaluación final.' });

    return res.json({ tema: tRows[0], numero_intento: Number(cntRow.intentos || 0) + 1, preguntas });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al iniciar evaluación final del tema.' });
  }
}

async function enviarEvaluacionTema(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const idTema = Number(req.params.idTema);
    const { respuestas, tiempo_estudio_seg } = req.body;
    const mat = await obtenerMatriculaActiva(idEst, conn);
    if (!mat) return res.status(400).json({ mensaje: 'Sin matrícula activa.' });

    await conn.beginTransaction();
    const [tRows] = await conn.query('SELECT * FROM tema WHERE id_tema = ? AND id_curso = ? LIMIT 1', [idTema, mat.id_curso]);
    if (!tRows.length) { await conn.rollback(); return res.status(404).json({ mensaje: 'Tema no encontrado.' }); }
    const tema = tRows[0];

    const ids = (respuestas || []).map((r) => Number(r.id_pregunta)).filter(Boolean);
    if (!ids.length) { await conn.rollback(); return res.status(400).json({ mensaje: 'No se recibieron respuestas.' }); }
    const [banco] = await conn.query('SELECT id_pregunta, enunciado, respuesta_correcta, explicacion FROM pregunta WHERE id_pregunta IN (?)', [ids]);
    const mapa = new Map(banco.map((b) => [b.id_pregunta, b]));

    let aciertos = 0;
    const detalle = [];
    for (const r of (respuestas || [])) {
      const p = mapa.get(Number(r.id_pregunta));
      if (!p) continue;
      const sel = String(r.opcion || '').toUpperCase();
      const ok = sel === p.respuesta_correcta;
      if (ok) aciertos += 1;
      detalle.push({
        id_pregunta: p.id_pregunta,
        enunciado: p.enunciado,
        seleccionada: sel,
        correcta: p.respuesta_correcta,
        es_correcta: ok,
        explicacion: p.explicacion,
      });
    }

    const totalPreguntas = detalle.length || 1;
    const porcentaje = Number(((aciertos / totalPreguntas) * 100).toFixed(2));
    const nota = Number((porcentaje / 20).toFixed(2));
    const aprobado = porcentaje >= 80 ? 1 : 0;

    const [[prevEval]] = await conn.query(
      "SELECT COUNT(*) AS intentos FROM evaluacion WHERE id_matricula = ? AND id_tema = ? AND tipo = 'evaluacion_tema'",
      [mat.id_matricula, idTema]
    );
    const numIntento = Number(prevEval.intentos || 0) + 1;

    const [ptRows] = await conn.query('SELECT * FROM progreso_tema WHERE id_matricula = ? AND id_tema = ?', [mat.id_matricula, idTema]);
    const prevPt = ptRows[0];

    let perlasGanadas = 0;
    const yaTenia = prevPt ? Number(prevPt.perlas_tema_otorgadas) === 1 : false;
    if (aprobado && !yaTenia) {
      perlasGanadas += Number(tema.perlas_evaluacion || 25);
      await otorgarPerlas(conn, idEst, perlasGanadas, 'evaluacion_tema_aprobada', `Tema aprobado: ${tema.nombre_tema}`);
      await conn.query(
        'UPDATE progreso_tema SET perlas_tema_otorgadas = 1 WHERE id_matricula = ? AND id_tema = ?',
        [mat.id_matricula, idTema]
      );
    }

    await conn.query(
      `INSERT INTO evaluacion
        (id_matricula, id_tema, id_subtema, tipo, num_intento, bloque_usado,
         aciertos, total_preguntas, porcentaje, nota, aprobado, perlas_ganadas, tiempo_estudio_seg, respuestas_json)
       VALUES (?, ?, NULL, 'evaluacion_tema', ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        mat.id_matricula, idTema, numIntento,
        aciertos, totalPreguntas, porcentaje, nota, aprobado, perlasGanadas,
        Number(tiempo_estudio_seg || 120), JSON.stringify(detalle),
      ]
    );

    if (aprobado) {
      const [sigTema] = await conn.query(
        'SELECT id_tema FROM tema WHERE id_curso = ? AND id_materia = ? AND orden > ? AND activo = 1 ORDER BY orden ASC LIMIT 1',
        [mat.id_curso, tema.id_materia, tema.orden]
      );
      if (sigTema.length > 0) {
        await conn.query(
          "INSERT INTO progreso_tema (id_matricula, id_tema, tema_visto_biblioteca, desbloqueado, notas_subtemas_json) VALUES (?, ?, 0, 1, '[]') ON DUPLICATE KEY UPDATE desbloqueado = 1",
          [mat.id_matricula, sigTema[0].id_tema]
        );
      }
      perlasGanadas += await verificarLogro(conn, idEst, 'maestro_tema');
    }

    const resumen = await recalcularNotasJerarquia(conn, mat.id_matricula, idTema);
    await actualizarRacha(conn, idEst);
    await conn.commit();

    return res.json({
      mensaje: aprobado ? '¡Tema superado con >= 80%! El siguiente tema ya está desbloqueado.' : 'Debes obtener al menos 80% para aprobar el tema.',
      num_intento: numIntento,
      aciertos,
      total_preguntas: totalPreguntas,
      porcentaje,
      nota,
      aprobado: Boolean(aprobado),
      perlas_ganadas: perlasGanadas,
      nota_tema: resumen.notaTema,
      nota_curso: resumen.notaCurso,
      detalle,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al calificar evaluación final del tema.' });
  } finally {
    conn.release();
  }
}

async function obtenerNotas(req, res) {
  try {
    const idEst = getIdEst(req);
    const [matRows] = await pool.query(
      `SELECT m.*, c.nombre AS curso_nombre
       FROM matricula m
       INNER JOIN curso c ON c.id_curso = m.id_curso
       WHERE m.id_estudiante = ? AND m.activo = 1
       ORDER BY m.anio_lectivo DESC, m.id_matricula DESC`,
      [idEst]
    );
    const matriculas = matRows.map((m) => ({
      ...m,
      notas_materias: parseJsonSafe(m.notas_materias_json, []),
    }));
    const matActiva = matriculas.find((m) => m.estado === 'activa') || matriculas[0] || null;
    let notas = [];
    let promediosMateria = [];
    let jerarquia = [];

    if (matActiva) {
      const [nRows] = await pool.query(
        `SELECT ev.id_evaluacion, t.id_materia, ev.id_tema, ev.id_subtema,
                ev.tipo, ev.num_intento, ev.bloque_usado, ev.aciertos, ev.total_preguntas,
                ev.porcentaje, ev.nota, ev.aprobado, ev.fecha_realizacion,
                m.nombre AS materia_nombre, t.nombre_tema, s.nombre_subtema, c.nombre AS curso_nombre
         FROM evaluacion ev
         INNER JOIN matricula mat ON mat.id_matricula = ev.id_matricula
         INNER JOIN curso c ON c.id_curso = mat.id_curso
         INNER JOIN tema t ON t.id_tema = ev.id_tema
         INNER JOIN materia m ON m.id_materia = t.id_materia
         LEFT JOIN subtema s ON s.id_subtema = ev.id_subtema
         WHERE ev.id_matricula = ?
         ORDER BY m.id_materia, ev.fecha_realizacion DESC, ev.id_evaluacion DESC`,
        [matActiva.id_matricula]
      );
      notas = nRows;

      const [pmRows] = await pool.query(
        `SELECT m.id_materia, m.nombre AS materia_nombre, m.icono,
                ROUND(COALESCE(AVG(ev.nota), 0), 2) AS promedio,
                ROUND(COALESCE(AVG(ev.porcentaje), 0), 2) AS porcentaje_promedio,
                COUNT(ev.id_evaluacion) AS total_evaluaciones
         FROM materia m
         LEFT JOIN tema t ON t.id_materia = m.id_materia
         LEFT JOIN evaluacion ev ON ev.id_tema = t.id_tema AND ev.id_matricula = ?
         WHERE m.activo = 1
         GROUP BY m.id_materia, m.nombre, m.icono
         ORDER BY m.id_materia ASC`,
        [matActiva.id_matricula]
      );
      promediosMateria = pmRows;

      const [temasCurso] = await pool.query(
        `SELECT t.id_tema, t.id_materia, t.nombre_tema, t.orden,
                pt.tema_visto_biblioteca, pt.subtemas_completados, pt.evaluacion_aprobada,
                pt.num_intentos_eval, pt.nota_evaluacion, pt.nota_tema, pt.notas_subtemas_json
         FROM tema t
         LEFT JOIN progreso_tema pt ON pt.id_tema = t.id_tema AND pt.id_matricula = ?
         WHERE t.id_curso = ? AND t.activo = 1
         ORDER BY t.id_materia ASC, t.orden ASC`,
        [matActiva.id_matricula, matActiva.id_curso]
      );

      jerarquia = pmRows.map((pm) => ({
        id_materia: pm.id_materia,
        materia_nombre: pm.materia_nombre,
        icono: pm.icono,
        promedio: Number(pm.promedio || 0),
        porcentaje_promedio: Number(pm.porcentaje_promedio || 0),
        total_evaluaciones: Number(pm.total_evaluaciones || 0),
        temas: temasCurso
          .filter((tc) => tc.id_materia === pm.id_materia)
          .map((tc) => ({
            id_tema: tc.id_tema,
            nombre_tema: tc.nombre_tema,
            orden: tc.orden,
            tema_visto_biblioteca: Number(tc.tema_visto_biblioteca || 0) === 1,
            evaluacion_aprobada: Number(tc.evaluacion_aprobada || 0) === 1,
            num_intentos_eval: Number(tc.num_intentos_eval || 0),
            mejor_porcentaje_eval: Number((Number(tc.nota_evaluacion || 0) * 20).toFixed(2)),
            nota_evaluacion: Number(tc.nota_evaluacion || 0),
            nota_tema: Number(tc.nota_tema || 0),
            subtemas: parseJsonSafe(tc.notas_subtemas_json, []),
          })),
      }));
    }

    return res.json({
      matriculas,
      matricula_actual: matActiva,
      notas,
      promedios_materia: promediosMateria,
      jerarquia,
    });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al consultar el boletín de notas.' });
  }
}

async function obtenerTienda(req, res) {
  try {
    const idEst = getIdEst(req);
    const [[est]] = await pool.query(
      `SELECT id_usuario AS id_estudiante, perlas_disponibles, racha_actual,
              avatar_equipado, marco_equipado, tema_perfil_equipado, insignia_equipada,
              cosmeticos_comprados_json, logros_json, historial_perlas_json
       FROM usuario WHERE id_usuario = ?`,
      [idEst]
    );

    const comprados = parseJsonSafe(est.cosmeticos_comprados_json, []);
    const cosmeticos = COSMETICOS_CATALOGO.map((c) => {
      const equipado = c.campo_db && (est[c.campo_db] === c.codigo || est[c.campo_db] === c.icono_o_asset) ? 1 : 0;
      return {
        ...c,
        comprado: comprados.includes(c.codigo) || equipado === 1 ? 1 : 0,
        equipado,
      };
    });

    const logrosObtenidos = parseJsonSafe(est.logros_json, []);
    const logros = LOGROS_SISTEMA.map((l) => ({ ...l, obtenido: logrosObtenidos.includes(l.codigo) }));
    const movimientos = parseJsonSafe(est.historial_perlas_json, []);

    const [ranking] = await pool.query(`
      SELECT e.id_usuario AS id_estudiante, CONCAT(e.primer_nombre, ' ', e.primer_apellido) AS nombre,
             e.perlas_disponibles, e.racha_actual, e.avatar_equipado, e.insignia_equipada,
             COALESCE((SELECT m.nota_curso FROM matricula m WHERE m.id_estudiante = e.id_usuario AND m.estado = 'activa' LIMIT 1), 0) AS nota_curso
      FROM usuario e WHERE e.rol = 'estudiante' AND e.activo = 1
      ORDER BY e.perlas_disponibles DESC, nota_curso DESC LIMIT 15
    `);

    return res.json({ estudiante: est, cosmeticos, movimientos, logros, ranking });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cargar la tienda de perlas.' });
  }
}

async function comprarCosmetico(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const codigo = String(req.params.codigo || '').trim();
    const cos = COSMETICO_POR_CODIGO.get(codigo);
    if (!cos) return res.status(404).json({ mensaje: 'Mejora de perfil no encontrada.' });

    await conn.beginTransaction();
    const [[est]] = await conn.query(
      'SELECT perlas_disponibles, cosmeticos_comprados_json FROM usuario WHERE id_usuario = ? FOR UPDATE',
      [idEst]
    );
    const comprados = parseJsonSafe(est.cosmeticos_comprados_json, []);
    if (comprados.includes(codigo)) {
      await conn.rollback();
      return res.status(400).json({ mensaje: 'Ya adquiriste esta mejora de perfil.' });
    }
    if (Number(est.perlas_disponibles) < Number(cos.precio_perlas)) {
      await conn.rollback();
      return res.status(400).json({ mensaje: 'No tienes suficientes perlas para esta mejora.' });
    }

    const nuevoSaldo = await otorgarPerlas(conn, idEst, -Number(cos.precio_perlas), 'compra_cosmetico', `Compra: ${cos.nombre}`);
    comprados.push(codigo);
    await conn.query('UPDATE usuario SET cosmeticos_comprados_json = ? WHERE id_usuario = ?', [
      JSON.stringify(comprados),
      idEst,
    ]);

    await conn.commit();
    const perfil = await obtenerPerfilCompleto(req.usuario);
    return res.json({
      mensaje: `¡Adquiriste ${cos.nombre}! Ahora puedes equiparlo.`,
      perlas_disponibles: nuevoSaldo,
      usuario: perfil,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al comprar cosmético.' });
  } finally {
    conn.release();
  }
}

async function equiparCosmetico(req, res) {
  const conn = await pool.getConnection();
  try {
    const idEst = getIdEst(req);
    const codigo = String(req.params.codigo || '').trim();
    const cos = COSMETICO_POR_CODIGO.get(codigo);
    if (!cos) return res.status(404).json({ mensaje: 'Mejora de perfil no encontrada.' });

    await conn.beginTransaction();
    const [[est]] = await conn.query(
      'SELECT cosmeticos_comprados_json FROM usuario WHERE id_usuario = ? FOR UPDATE',
      [idEst]
    );
    const comprados = parseJsonSafe(est.cosmeticos_comprados_json, []);
    if (!comprados.includes(codigo)) {
      await conn.rollback();
      return res.status(404).json({ mensaje: 'Primero debes adquirir esta mejora con perlas.' });
    }

    const campo = cos.campo_db;
    if (!CAMPOS_COSMETICO_VALIDOS.has(campo)) {
      await conn.rollback();
      return res.status(400).json({ mensaje: 'Tipo de cosmético no válido.' });
    }

    await conn.query(`UPDATE usuario SET ${campo} = ? WHERE id_usuario = ?`, [cos.icono_o_asset, idEst]);
    await conn.commit();
    const perfil = await obtenerPerfilCompleto(req.usuario);
    return res.json({ mensaje: `¡Equipaste ${cos.nombre}!`, usuario: perfil });
  } catch (error) {
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al equipar cosmético.' });
  } finally {
    conn.release();
  }
}

module.exports = {
  dashboard,
  obtenerDiagnostico,
  responderDiagnostico,
  listarMaterias,
  obtenerRutaMateria,
  obtenerBiblioteca,
  marcarTemaVisto,
  iniciarSubtema,
  enviarSubtema,
  iniciarEvaluacionTema,
  enviarEvaluacionTema,
  obtenerNotas,
  obtenerTienda,
  comprarCosmetico,
  equiparCosmetico,
};

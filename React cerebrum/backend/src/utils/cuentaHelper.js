const pool = require('../config/db');
const { COSMETICOS_CATALOGO } = require('./catalogoGamificacion');

const TIPOS_DOC_VALIDOS = new Set(['TI', 'CC', 'CE', 'RC', 'PAS']);

function normalizarTipoDocumento(val) {
  if (!val) return null;
  const norm = String(val).trim().toUpperCase();
  return TIPOS_DOC_VALIDOS.has(norm) ? norm : null;
}

function parseJsonSafe(raw, fallback = []) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try { return JSON.parse(raw); } catch { return fallback; }
}

async function correoExisteGlobal(correo, excluirId = null) {
  const email = String(correo || '').trim().toLowerCase();
  const [rows] = await pool.query(
    'SELECT id_usuario FROM usuario WHERE LOWER(correo) = ? AND (? IS NULL OR id_usuario != ?) LIMIT 1',
    [email, excluirId, excluirId]
  );
  return rows.length > 0;
}

function construirCosmeticosEquipados(usr) {
  const eq = {};
  const mapCampo = [
    ['avatar', usr.avatar_equipado],
    ['marco', usr.marco_equipado],
    ['tema_perfil', usr.tema_perfil_equipado],
    ['insignia_visual', usr.insignia_equipada],
  ];
  for (const [tipo, valor] of mapCampo) {
    if (!valor) continue;
    const item = COSMETICOS_CATALOGO.find((c) => c.tipo === tipo && (c.codigo === valor || c.icono_o_asset === valor));
    eq[tipo] = item || { tipo, codigo: valor, icono_o_asset: valor, nombre: valor };
  }
  return eq;
}

async function obtenerPerfilCompleto(identidad) {
  const idUsuario = identidad.id || identidad.id_usuario || identidad.id_estudiante;
  if (!idUsuario) return null;

  const [uRows] = await pool.query(
    `SELECT id_usuario, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
            tipo_documento, numero_documento, correo, telefono, rol, especialidad,
            perlas_disponibles, racha_actual, ultima_actividad,
            avatar_equipado, marco_equipado, tema_perfil_equipado, insignia_equipada,
            cosmeticos_comprados_json, logros_json, historial_perlas_json,
            debe_cambiar_contrasena, token_version
     FROM usuario
     WHERE id_usuario = ? AND activo = 1 LIMIT 1`,
    [idUsuario]
  );
  if (!uRows.length) return null;
  const u = uRows[0];

  const base = {
    id: u.id_usuario,
    tipoCuenta: 'usuario',
    rol: u.rol,
    id_usuario: u.id_usuario,
    id_estudiante: u.rol === 'estudiante' ? u.id_usuario : null,
    id_profesor: u.rol === 'profesor' ? u.id_usuario : null,
    primer_nombre: u.primer_nombre,
    segundo_nombre: u.segundo_nombre,
    primer_apellido: u.primer_apellido,
    segundo_apellido: u.segundo_apellido,
    nombre_completo: [u.primer_nombre, u.primer_apellido].filter(Boolean).join(' '),
    tipo_documento: u.tipo_documento,
    numero_documento: u.numero_documento,
    correo: u.correo,
    telefono: u.telefono,
    especialidad: u.especialidad || null,
    debe_cambiar_contrasena: Number(u.debe_cambiar_contrasena) === 1,
    token_version: Number(u.token_version) || 0,
  };

  if (u.rol === 'estudiante') {
    const [matRows] = await pool.query(
      `SELECT m.id_matricula, m.id_curso, m.anio_lectivo, m.nota_curso, m.notas_materias_json,
              m.diagnostico_puntaje, m.estado, c.numero_grado, c.nombre AS curso_nombre, c.nivel_escolar
       FROM matricula m
       INNER JOIN curso c ON c.id_curso = m.id_curso
       WHERE m.id_estudiante = ? AND m.estado = 'activa' AND m.activo = 1
       ORDER BY m.anio_lectivo DESC, m.id_matricula DESC LIMIT 1`,
      [u.id_usuario]
    );
    const matriculaActiva = matRows[0]
      ? { ...matRows[0], notas_materias: parseJsonSafe(matRows[0].notas_materias_json, []) }
      : null;

    return {
      ...base,
      perlas_disponibles: u.perlas_disponibles,
      racha_actual: u.racha_actual,
      cosmeticos_comprados: parseJsonSafe(u.cosmeticos_comprados_json, []),
      logros: parseJsonSafe(u.logros_json, []),
      historial_perlas: parseJsonSafe(u.historial_perlas_json, []),
      matricula_activa: matriculaActiva,
      cosmeticos_equipados: construirCosmeticosEquipados(u),
    };
  }

  if (u.rol === 'profesor') {
    const [asigs] = await pool.query(
      `SELECT pm.id_curso, pm.id_materia, c.nombre AS curso_nombre, m.nombre AS materia_nombre
       FROM profesor_materia pm
       INNER JOIN curso c ON c.id_curso = pm.id_curso
       INNER JOIN materia m ON m.id_materia = pm.id_materia
       WHERE pm.id_profesor = ?
       ORDER BY c.numero_grado ASC, m.id_materia ASC`,
      [u.id_usuario]
    );
    return {
      ...base,
      asignaciones: asigs.map((a) => ({
        ...a,
        id_asignacion: `${a.id_curso}-${a.id_materia}`,
      })),
    };
  }

  return base;
}

async function inicializarProgresoMatricula(conn, idMatricula, idCurso) {
  const [primerosTemas] = await conn.query(
    `SELECT t.id_tema
     FROM tema t
     INNER JOIN (
       SELECT id_materia, MIN(orden) AS min_orden
       FROM tema
       WHERE id_curso = ? AND activo = 1
       GROUP BY id_materia
     ) m ON m.id_materia = t.id_materia AND m.min_orden = t.orden
     WHERE t.id_curso = ? AND t.activo = 1`,
    [idCurso, idCurso]
  );

  for (const t of primerosTemas) {
    await conn.query(
      `INSERT IGNORE INTO progreso_tema (id_matricula, id_tema, tema_visto_biblioteca, desbloqueado, notas_subtemas_json)
       VALUES (?, ?, 0, 1, '[]')`,
      [idMatricula, t.id_tema]
    );
  }
}

module.exports = {
  parseJsonSafe,
  normalizarTipoDocumento,
  correoExisteGlobal,
  obtenerPerfilCompleto,
  inicializarProgresoMatricula,
};

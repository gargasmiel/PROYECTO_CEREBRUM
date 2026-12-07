import { useEffect, useMemo, useState } from 'react';
import {
  getMateriasAdmin,
  crearMateriaAdmin,
  estadoMateriaAdmin,
  actualizarMateriaAdmin, // NUEVA (ver adminService.nuevas.js)
  eliminarMateriaAdmin,   // NUEVA (ver adminService.nuevas.js)
} from '../../api/adminService';

const ICONOS = [
  ['bi-book', 'Libro Clásico'],
  ['bi-book-half', 'Lectura'],
  ['bi-calculator', 'Matemáticas / Cálculo'],
  ['bi-globe-americas', 'Ciencias Sociales'],
  ['bi-tree', 'Ciencias Naturales'],
  ['bi-translate', 'Idiomas / Inglés'],
  ['bi-laptop', 'Tecnología / Informática'],
  ['bi-palette', 'Artes'],
  ['bi-music-note-beamed', 'Música'],
  ['bi-lightbulb', 'Proyectos / Emprendimiento'],
  ['bi-heart-pulse', 'Educación Física / Salud'],
  ['bi-bank', 'Ética / Cívica'],
  ['bi-pencil', 'Lengua / Escritura'],
  ['bi-cpu', 'Robótica / Electrónica'],
];

const FORM_INICIAL = { nombre: '', descripcion: '', icono: 'bi-book' };

export default function AdminMaterias() {
  const [materias, setMaterias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [fMat, setFMat] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = () => {
    getMateriasAdmin()
      .then((r) => setMaterias(r.materias || []))
      .catch(() => setErr('No se pudo cargar el catálogo de materias.'));
  };

  useEffect(() => {
    getMateriasAdmin()
      .then((r) => setMaterias(r.materias || []))
      .catch(() => setErr('No se pudo cargar el catálogo de materias.'))
      .finally(() => setCargando(false));
  }, []);

  const activas = materias.filter((m) => m.activo).length;
  const ocultas = materias.length - activas;

  const materiasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return materias.filter((m) => {
      if (filtroEstado === 'activas' && !m.activo) return false;
      if (filtroEstado === 'ocultas' && m.activo) return false;
      if (!q) return true;
      return `${m.nombre} ${m.descripcion || ''}`.toLowerCase().includes(q);
    });
  }, [materias, busqueda, filtroEstado]);

  function limpiarFormulario() {
    setFMat(FORM_INICIAL);
    setEditandoId(null);
  }

  function empezarEdicion(m) {
    setMsg('');
    setErr('');
    setEditandoId(m.id_materia);
    setFMat({
      nombre: m.nombre || '',
      descripcion: m.descripcion || '',
      icono: m.icono || 'bi-book',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function guardarMateria(e) {
    e.preventDefault();
    setMsg('');
    setErr('');

    const payload = {
      nombre: fMat.nombre.trim(),
      descripcion: fMat.descripcion.trim(),
      icono: fMat.icono,
    };

    if (payload.nombre.length < 3) {
      setErr('El nombre de la materia debe tener al menos 3 caracteres.');
      return;
    }
    const repetida = materias.some(
      (m) => m.id_materia !== editandoId && m.nombre.trim().toLowerCase() === payload.nombre.toLowerCase()
    );
    if (repetida) {
      setErr('Ya existe una materia con ese nombre.');
      return;
    }

    setGuardando(true);
    try {
      const res = editandoId
        ? await actualizarMateriaAdmin(editandoId, payload)
        : await crearMateriaAdmin(payload);
      setMsg(res.mensaje || (editandoId ? 'Materia actualizada.' : 'Materia creada.'));
      limpiarFormulario();
      cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || (editandoId ? 'Error al actualizar materia.' : 'Error al crear materia.'));
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(m) {
    setMsg('');
    setErr('');
    try {
      await estadoMateriaAdmin(m.id_materia, m.activo ? 0 : 1);
      setMsg(`Materia "${m.nombre}" ${m.activo ? 'ocultada' : 'activada'}.`);
      cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo cambiar el estado de la materia.');
    }
  }

  async function eliminar(m) {
    setMsg('');
    setErr('');
    const ok = window.confirm(
      `¿Eliminar la materia "${m.nombre}"?\n\n` +
      'Esta acción no se puede deshacer. Si la materia ya tiene temas, evaluaciones o profesores asignados, ' +
      'es mejor ocultarla en lugar de eliminarla.'
    );
    if (!ok) return;
    try {
      const res = await eliminarMateriaAdmin(m.id_materia);
      setMsg(res.mensaje || 'Materia eliminada.');
      if (editandoId === m.id_materia) limpiarFormulario();
      cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo eliminar. Si tiene contenido asociado, ocúltala.');
    }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <div className="section-eyebrow">Administración · Catálogo</div>
          <h3 className="fw-bold mb-1">Gestión de Materias del Sistema</h3>
          <p className="mb-0 text-muted small">
            Administra las 4 asignaturas base y agrega nuevas materias extensibles para los cursos 1° a 11°.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <span className="badge badge-brand-soft px-3 py-2 rounded-pill">
            {materias.length} Materias Registradas
          </span>
          <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">{activas} Activas</span>
          <span className="badge bg-secondary-subtle text-secondary px-3 py-2 rounded-pill">{ocultas} Ocultas</span>
        </div>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}

      <div className="row g-3">
        <div className="col-lg-4">
          <div className={`card stat-card p-4 ${editandoId ? 'border-primary' : ''}`}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{editandoId ? 'Editar Materia' : 'Nueva Materia'}</h5>
              {editandoId && (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={limpiarFormulario}>
                  Cancelar
                </button>
              )}
            </div>
            <form onSubmit={guardarMateria} className="vstack gap-3">
              <div>
                <label className="form-label small fw-semibold">Nombre de la Materia *</label>
                <input
                  className="form-control"
                  placeholder="Ej. Inglés, Informática, Ética"
                  value={fMat.nombre}
                  onChange={(e) => setFMat({ ...fMat, nombre: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Descripción Curricular</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Competencias principales de la materia..."
                  value={fMat.descripcion}
                  onChange={(e) => setFMat({ ...fMat, descripcion: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Ícono Representativo</label>
                <div className="d-flex align-items-center gap-2">
                  <span className="kpi-icon kpi-icon-brand">
                    <i className={`bi ${fMat.icono}`}></i>
                  </span>
                  <select className="form-select" value={fMat.icono} onChange={(e) => setFMat({ ...fMat, icono: e.target.value })}>
                    {ICONOS.map(([cls, lbl]) => <option key={cls} value={cls}>{lbl}</option>)}
                  </select>
                </div>
              </div>
              <button className="btn btn-primary fw-semibold" disabled={guardando}>
                <i className={`bi ${editandoId ? 'bi-save' : 'bi-plus-circle'} me-1`}></i>
                {guardando ? 'Guardando...' : editandoId ? 'Guardar Cambios' : 'Registrar Materia'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card stat-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="fw-bold mb-0">Catálogo de Materias Curriculares</h5>
              <div className="d-flex flex-wrap gap-2">
                <select
                  className="form-select form-select-sm w-auto"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="todas">Todas</option>
                  <option value="activas">Solo activas</option>
                  <option value="ocultas">Solo ocultas</option>
                </select>
                <div className="input-group input-group-sm" style={{ maxWidth: 240 }}>
                  <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
                  <input
                    className="form-control"
                    placeholder="Buscar materia..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead>
                  <tr><th>Materia</th><th>Descripción</th><th>Contenido</th><th>Estado</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                  {cargando && (
                    <tr><td colSpan="5" className="text-center text-muted py-4">Cargando materias...</td></tr>
                  )}
                  {!cargando && materiasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        {materias.length === 0
                          ? 'Aún no hay materias. Registra la primera con el formulario.'
                          : 'Ninguna materia coincide con el filtro.'}
                      </td>
                    </tr>
                  )}
                  {materiasFiltradas.map((m) => (
                    <tr key={m.id_materia} className={editandoId === m.id_materia ? 'table-active' : ''}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="kpi-icon kpi-icon-brand" style={{ width: 36, height: 36, fontSize: '1rem' }}>
                            <i className={`bi ${m.icono || 'bi-book'}`}></i>
                          </span>
                          <span className="fw-semibold">{m.nombre}</span>
                        </div>
                      </td>
                      <td className="small text-muted">{m.descripcion || '—'}</td>
                      <td className="small">
                        {m.total_temas !== undefined || m.total_subtemas !== undefined ? (
                          <>
                            <div>{m.total_temas ?? 0} temas</div>
                            <div className="text-muted">{m.total_subtemas ?? 0} subtemas</div>
                          </>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${m.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                          {m.activo ? 'Activa' : 'Oculta'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            title="Editar materia"
                            onClick={() => empezarEdicion(m)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => cambiarEstado(m)}>
                            {m.activo ? 'Ocultar' : 'Activar'}
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            title="Eliminar materia"
                            onClick={() => eliminar(m)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

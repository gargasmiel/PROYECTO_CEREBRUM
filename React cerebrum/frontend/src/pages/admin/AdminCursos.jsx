import { useEffect, useMemo, useState } from 'react';
import {
  getCursosAdmin,     // NUEVA (ver adminService.estudiantes-cursos.js)
  crearCursoAdmin,    // NUEVA
  actualizarCursoAdmin, // NUEVA
  estadoCursoAdmin,   // NUEVA
} from '../../api/adminService';

const GRADOS = Array.from({ length: 11 }, (_, i) => i + 1);

// Nivel escolar sugerido según el grado (Colombia)
function nivelDeGrado(g) {
  const n = Number(g);
  if (n <= 5) return 'primaria';
  if (n <= 9) return 'secundaria';
  return 'media';
}

const FORM_INICIAL = { grado: '5', grupo: '', nivel_escolar: 'primaria' };

// Nombre visible del curso: "5°" o "5° A" si tiene grupo
const nombreCurso = (grado, grupo) => `${grado}°${grupo ? ` ${grupo.trim().toUpperCase()}` : ''}`;

export default function AdminCursos() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroGrado, setFiltroGrado] = useState('todos');
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = () =>
    getCursosAdmin()
      .then((r) => setCursos(r.cursos || []))
      .catch(() => setErr('No se pudieron cargar los cursos.'));

  useEffect(() => {
    getCursosAdmin()
      .then((r) => setCursos(r.cursos || []))
      .catch(() => setErr('No se pudieron cargar los cursos.'))
      .finally(() => setCargando(false));
  }, []);

  const porNivel = useMemo(() => {
    const base = { primaria: 0, secundaria: 0, media: 0 };
    cursos.forEach((c) => { if (base[c.nivel_escolar] !== undefined) base[c.nivel_escolar] += 1; });
    return base;
  }, [cursos]);

  const filtrados = useMemo(
    () => cursos.filter((c) => filtroGrado === 'todos' || String(c.grado) === filtroGrado),
    [cursos, filtroGrado]
  );

  const gradosSinCurso = GRADOS.filter((g) => !cursos.some((c) => Number(c.grado) === g));

  function limpiar() {
    setForm(FORM_INICIAL);
    setEditandoId(null);
  }

  function cambiarGrado(g) {
    setForm({ ...form, grado: g, nivel_escolar: nivelDeGrado(g) });
  }

  function empezarEdicion(c) {
    setMsg('');
    setErr('');
    setEditandoId(c.id_curso);
    setForm({
      grado: String(c.grado),
      grupo: c.grupo || '',
      nivel_escolar: c.nivel_escolar || nivelDeGrado(c.grado),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function guardar(e) {
    e.preventDefault();
    setMsg('');
    setErr('');

    const payload = {
      grado: Number(form.grado),
      grupo: form.grupo.trim().toUpperCase(),
      nivel_escolar: form.nivel_escolar,
      nombre: nombreCurso(form.grado, form.grupo),
    };

    const repetido = cursos.some(
      (c) => c.id_curso !== editandoId && c.nombre.trim().toLowerCase() === payload.nombre.toLowerCase()
    );
    if (repetido) {
      setErr(`Ya existe el curso "${payload.nombre}".`);
      return;
    }

    setGuardando(true);
    try {
      const r = editandoId
        ? await actualizarCursoAdmin(editandoId, payload)
        : await crearCursoAdmin(payload);
      setMsg(r.mensaje || (editandoId ? 'Curso actualizado.' : 'Curso creado.'));
      limpiar();
      await cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || (editandoId ? 'Error al actualizar el curso.' : 'Error al crear el curso.'));
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(c) {
    setMsg('');
    setErr('');
    try {
      await estadoCursoAdmin(c.id_curso, c.activo ? 0 : 1);
      setMsg(`Curso "${c.nombre}" ${c.activo ? 'desactivado' : 'activado'}.`);
      await cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo cambiar el estado del curso.');
    }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Administración · Estructura escolar</div>
          <h3 className="fw-bold mb-1">Grados y Cursos</h3>
          <p className="mb-0 text-muted small">
            Define los grados (1° a 11°) y los cursos o grupos de cada uno (ej. 5° A, 5° B) donde se matriculan los estudiantes.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <span className="badge badge-brand-soft px-3 py-2 rounded-pill">{cursos.length} Cursos</span>
          <span className="badge badge-neutral px-3 py-2 rounded-pill">{porNivel.primaria} Primaria</span>
          <span className="badge badge-neutral px-3 py-2 rounded-pill">{porNivel.secundaria} Secundaria</span>
          <span className="badge badge-neutral px-3 py-2 rounded-pill">{porNivel.media} Media</span>
        </div>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}
      {!cargando && gradosSinCurso.length > 0 && (
        <div className="alert alert-warning py-2 small mb-0">
          <i className="bi bi-info-circle me-1"></i>
          Grados sin ningún curso creado: {gradosSinCurso.map((g) => `${g}°`).join(', ')}.
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-4">
          <div className={`card stat-card p-4 ${editandoId ? 'border-primary' : ''}`}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{editandoId ? 'Editar Curso' : 'Nuevo Curso'}</h5>
              {editandoId && (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={limpiar}>Cancelar</button>
              )}
            </div>
            <form onSubmit={guardar} className="vstack gap-3">
              <div>
                <label className="form-label small fw-semibold">Grado *</label>
                <select className="form-select" value={form.grado} onChange={(e) => cambiarGrado(e.target.value)}>
                  {GRADOS.map((g) => <option key={g} value={g}>{g}°</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Grupo / Sección</label>
                <input
                  className="form-control"
                  placeholder="Ej. A, B, 01 (opcional)"
                  maxLength={4}
                  value={form.grupo}
                  onChange={(e) => setForm({ ...form, grupo: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Nivel Escolar</label>
                <select className="form-select" value={form.nivel_escolar} onChange={(e) => setForm({ ...form, nivel_escolar: e.target.value })}>
                  <option value="primaria">Primaria (1° a 5°)</option>
                  <option value="secundaria">Secundaria (6° a 9°)</option>
                  <option value="media">Media (10° y 11°)</option>
                </select>
              </div>
              <div className="small text-muted">
                Nombre del curso: <strong className="text-dark">{nombreCurso(form.grado, form.grupo)}</strong>
              </div>
              <button className="btn btn-primary fw-semibold" disabled={guardando}>
                <i className={`bi ${editandoId ? 'bi-save' : 'bi-plus-circle'} me-1`}></i>
                {guardando ? 'Guardando...' : editandoId ? 'Guardar Cambios' : 'Crear Curso'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card stat-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="fw-bold mb-0">Cursos Registrados</h5>
              <select className="form-select form-select-sm w-auto" value={filtroGrado} onChange={(e) => setFiltroGrado(e.target.value)}>
                <option value="todos">Todos los grados</option>
                {GRADOS.map((g) => <option key={g} value={String(g)}>{g}°</option>)}
              </select>
            </div>

            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead>
                  <tr><th>Curso</th><th>Grado</th><th>Nivel</th><th>Estudiantes</th><th>Estado</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                  {cargando && (
                    <tr><td colSpan="6" className="text-center text-muted py-4">Cargando cursos...</td></tr>
                  )}
                  {!cargando && filtrados.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        {cursos.length === 0 ? 'Aún no hay cursos. Crea el primero con el formulario.' : 'No hay cursos en ese grado.'}
                      </td>
                    </tr>
                  )}
                  {filtrados.map((c) => (
                    <tr key={c.id_curso} className={editandoId === c.id_curso ? 'table-active' : ''}>
                      <td className="fw-semibold">{c.nombre}</td>
                      <td>{c.grado}°</td>
                      <td><span className="badge badge-neutral text-capitalize">{c.nivel_escolar}</span></td>
                      <td>{c.estudiantes ?? 0}</td>
                      <td>
                        <span className={`badge ${c.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                          {c.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-outline-primary btn-sm" title="Editar curso" onClick={() => empezarEdicion(c)}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => cambiarEstado(c)}>
                            {c.activo ? 'Desactivar' : 'Activar'}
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

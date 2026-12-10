import { useEffect, useMemo, useState } from 'react';
import {
  getUsuariosGlobal,
  getAdminCatalogos,
  crearUsuarioGlobal,
  estadoCuentaGlobal,
  matricularEstudianteAdmin, // NUEVA (ver adminService.estudiantes-cursos.js)
  retirarMatriculaAdmin,     // NUEVA (ver adminService.estudiantes-cursos.js)
} from '../../api/adminService';

const FORM_INICIAL = {
  primer_nombre: '',
  segundo_nombre: '',
  primer_apellido: '',
  segundo_apellido: '',
  tipo_documento: 'TI',
  numero_documento: '',
  telefono: '',
  correo: '',
  contrasena: '',
  id_curso: '',
};

const uid = (x) => x.id_usuario ?? x.id;

export default function AdminEstudiantes() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCurso, setFiltroCurso] = useState('todos');
  const [cambioCurso, setCambioCurso] = useState({}); // { [idEstudiante]: id_curso }
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function cargarTodo() {
    try {
      const [uRes, catRes] = await Promise.all([getUsuariosGlobal(), getAdminCatalogos()]);
      setEstudiantes(uRes.estudiantes || []);
      setCursos(catRes.cursos || []);
    } catch {
      setErr('Error al cargar estudiantes y cursos.');
    }
  }

  useEffect(() => {
    Promise.all([getUsuariosGlobal(), getAdminCatalogos()])
      .then(([uRes, catRes]) => {
        setEstudiantes(uRes.estudiantes || []);
        setCursos(catRes.cursos || []);
      })
      .catch(() => setErr('Error al cargar estudiantes y cursos.'))
      .finally(() => setCargando(false));
  }, []);

  const sinMatricula = estudiantes.filter((e) => !e.curso_actual).length;

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return estudiantes.filter((e) => {
      if (filtroCurso === 'sin' && e.curso_actual) return false;
      if (filtroCurso !== 'todos' && filtroCurso !== 'sin' && String(e.id_curso) !== filtroCurso) return false;
      if (!q) return true;
      return `${e.primer_nombre} ${e.segundo_nombre || ''} ${e.primer_apellido} ${e.segundo_apellido || ''} ${e.correo} ${e.numero_documento || ''} ${e.curso_actual || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [estudiantes, busqueda, filtroCurso]);

  async function registrar(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (!form.id_curso) {
      setErr('Selecciona el curso de matrícula del estudiante.');
      return;
    }
    setGuardando(true);
    try {
      // Registro + matrícula en una sola operación (el backend crea la cuenta y la matrícula)
      const r = await crearUsuarioGlobal({
        ...form,
        rol: 'estudiante',
        id_curso: Number(form.id_curso),
      });
      setMsg(r.mensaje || 'Estudiante registrado y matriculado.');
      setForm({ ...FORM_INICIAL, id_curso: form.id_curso }); // conserva el curso para registrar varios seguidos
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al registrar el estudiante.');
    } finally {
      setGuardando(false);
    }
  }

  async function matricular(est) {
    setMsg('');
    setErr('');
    const idCurso = cambioCurso[uid(est)];
    if (!idCurso) {
      setErr('Selecciona un curso para matricular.');
      return;
    }
    try {
      const r = await matricularEstudianteAdmin(uid(est), { id_curso: Number(idCurso) });
      setMsg(r.mensaje || 'Matrícula actualizada.');
      setCambioCurso((p) => ({ ...p, [uid(est)]: '' }));
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo actualizar la matrícula.');
    }
  }

  async function retirar(est) {
    setMsg('');
    setErr('');
    const ok = window.confirm(
      `¿Retirar la matrícula de ${est.primer_nombre} ${est.primer_apellido} del curso ${est.curso_actual}?\n\n` +
      'La cuenta seguirá existiendo, pero quedará sin curso.'
    );
    if (!ok) return;
    try {
      const r = await retirarMatriculaAdmin(uid(est));
      setMsg(r.mensaje || 'Matrícula retirada.');
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo retirar la matrícula.');
    }
  }

  async function toggleActivo(est) {
    setMsg('');
    setErr('');
    try {
      await estadoCuentaGlobal('usuario', uid(est), { activo: est.activo ? 0 : 1 });
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo cambiar el estado de la cuenta.');
    }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Administración · Estudiantes</div>
          <h3 className="fw-bold mb-1">Registro y Matrícula de Estudiantes</h3>
          <p className="mb-0 text-muted small">
            Crea la cuenta del estudiante y matricúlalo en su curso en un solo paso. También puedes cambiar o retirar matrículas.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <span className="badge badge-brand-soft px-3 py-2 rounded-pill">
            <i className="bi bi-people me-1"></i> {estudiantes.length} Estudiantes
          </span>
          <span className="badge bg-warning-subtle text-warning-emphasis px-3 py-2 rounded-pill">
            {sinMatricula} Sin matrícula
          </span>
        </div>
      </div>

      {msg && (
        <div className="alert alert-success py-2 mb-0 d-flex align-items-center gap-2">
          <i className="bi bi-check-circle-fill"></i><span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="alert alert-danger py-2 mb-0 d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill"></i><span>{err}</span>
        </div>
      )}

      {/* Registro + matrícula */}
      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-1">Registrar y Matricular Estudiante</h5>
        <small className="text-muted d-block mb-3">
          Los campos con * son obligatorios. El estudiante quedará matriculado en el curso elegido.
        </small>
        <form onSubmit={registrar} className="row g-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Primer Nombre *</label>
            <input className="form-control form-control-sm" value={form.primer_nombre} onChange={(e) => setForm({ ...form, primer_nombre: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Segundo Nombre</label>
            <input className="form-control form-control-sm" placeholder="Opcional" value={form.segundo_nombre} onChange={(e) => setForm({ ...form, segundo_nombre: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Primer Apellido *</label>
            <input className="form-control form-control-sm" value={form.primer_apellido} onChange={(e) => setForm({ ...form, primer_apellido: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Segundo Apellido</label>
            <input className="form-control form-control-sm" placeholder="Opcional" value={form.segundo_apellido} onChange={(e) => setForm({ ...form, segundo_apellido: e.target.value })} />
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold">Tipo Doc.</label>
            <select className="form-select form-select-sm" value={form.tipo_documento} onChange={(e) => setForm({ ...form, tipo_documento: e.target.value })}>
              {['TI', 'RC', 'CC', 'CE', 'PAS'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Número Documento</label>
            <input className="form-control form-control-sm" value={form.numero_documento} onChange={(e) => setForm({ ...form, numero_documento: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Teléfono / Acudiente</label>
            <input className="form-control form-control-sm" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Correo *</label>
            <input type="email" className="form-control form-control-sm" placeholder="estudiante@institucion.edu.co" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Contraseña inicial *</label>
            <input type="password" minLength={6} autoComplete="new-password" className="form-control form-control-sm" placeholder="Mín. 6 caracteres" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Curso de Matrícula *</label>
            <select className="form-select form-select-sm" value={form.id_curso} onChange={(e) => setForm({ ...form, id_curso: e.target.value })} required>
              <option value="">Selecciona un curso…</option>
              {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="col-md-4 d-flex align-items-end justify-content-end">
            <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={guardando}>
              <i className="bi bi-person-plus-fill me-1"></i>
              {guardando ? 'Registrando...' : 'Registrar y Matricular'}
            </button>
          </div>
        </form>
      </div>

      {/* Listado y gestión de matrícula */}
      <div className="card stat-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <h5 className="fw-bold mb-0">Estudiantes Matriculados ({filtrados.length})</h5>
          <div className="d-flex flex-wrap gap-2">
            <select className="form-select form-select-sm w-auto" value={filtroCurso} onChange={(e) => setFiltroCurso(e.target.value)}>
              <option value="todos">Todos los cursos</option>
              <option value="sin">Sin matrícula</option>
              {cursos.map((c) => <option key={c.id_curso} value={String(c.id_curso)}>{c.nombre}</option>)}
            </select>
            <div className="input-group input-group-sm" style={{ maxWidth: 280 }}>
              <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
              <input className="form-control" placeholder="Nombre, correo o documento..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Curso actual</th>
                <th>Cambiar / Asignar curso</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr><td colSpan="5" className="text-center text-muted py-4">Cargando estudiantes...</td></tr>
              )}
              {!cargando && filtrados.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    {estudiantes.length === 0 ? 'Aún no hay estudiantes registrados.' : 'Ningún estudiante coincide con el filtro.'}
                  </td>
                </tr>
              )}
              {filtrados.map((s) => (
                <tr key={uid(s)}>
                  <td>
                    <div className="fw-semibold">{s.primer_nombre} {s.segundo_nombre || ''} {s.primer_apellido} {s.segundo_apellido || ''}</div>
                    <div className="small text-muted">{s.correo}</div>
                    {s.numero_documento && (
                      <span className="badge bg-light text-dark border mt-1">{s.tipo_documento || 'TI'} {s.numero_documento}</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${s.curso_actual ? 'badge-brand-soft' : 'bg-warning-subtle text-warning-emphasis'}`}>
                      {s.curso_actual || 'Sin matrícula'}
                    </span>
                  </td>
                  <td style={{ minWidth: 240 }}>
                    <div className="d-flex gap-1">
                      <select
                        className="form-select form-select-sm w-auto"
                        value={cambioCurso[uid(s)] || ''}
                        onChange={(e) => setCambioCurso({ ...cambioCurso, [uid(s)]: e.target.value })}
                      >
                        <option value="">Selecciona…</option>
                        {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                      </select>
                      <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => matricular(s)}>
                        {s.curso_actual ? 'Cambiar' : 'Matricular'}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${s.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                      {s.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActivo(s)}>
                        {s.activo ? 'Desactivar' : 'Activar'}
                      </button>
                      {s.curso_actual && (
                        <button className="btn btn-outline-danger btn-sm" title="Retirar matrícula" onClick={() => retirar(s)}>
                          <i className="bi bi-box-arrow-right"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

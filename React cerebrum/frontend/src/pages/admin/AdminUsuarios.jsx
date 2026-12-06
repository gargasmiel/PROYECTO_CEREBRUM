import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import {
  getUsuariosGlobal,
  getAdminCatalogos,
  crearUsuarioGlobal,
  asignarProfesorAdmin,
  quitarAsignacionAdmin,
  estadoCuentaGlobal,
  restablecerContrasenaAdmin,
} from '../../api/adminService';

const FORM_INICIAL = {
  primer_nombre: '',
  segundo_nombre: '',
  primer_apellido: '',
  segundo_apellido: '',
  tipo_documento: 'CC',
  numero_documento: '',
  telefono: '',
  correo: '',
  contrasena: '',
  rol: 'profesor',
  especialidad: '',
  id_curso: '5',
};

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [claveTemp, setClaveTemp] = useState(null);
  const [tab, setTab] = useState('personal');
  const [busqueda, setBusqueda] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [materias, setMaterias] = useState([]);

  const [form, setForm] = useState(FORM_INICIAL);
  const [asigPendientes, setAsigPendientes] = useState([]);
  const [nuevaAsig, setNuevaAsig] = useState({ id_curso: '5', id_materia: '4' });
  const [asigRapida, setAsigRapida] = useState({});

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function cargarTodo() {
    try {
      const [uRes, catRes] = await Promise.all([getUsuariosGlobal(), getAdminCatalogos()]);
      setUsuarios(uRes.usuarios || []);
      setEstudiantes(uRes.estudiantes || []);
      setCursos(catRes.cursos || []);
      setMaterias(catRes.materias || []);
    } catch {
      setErr('Error al cargar cuentas y catálogos.');
    }
  }

  useEffect(() => {
    Promise.all([getUsuariosGlobal(), getAdminCatalogos()])
      .then(([uRes, catRes]) => {
        setUsuarios(uRes.usuarios || []);
        setEstudiantes(uRes.estudiantes || []);
        setCursos(catRes.cursos || []);
        setMaterias(catRes.materias || []);
      })
      .catch(() => {});
  }, []);

  function agregarAsigPrevia() {
    const idCurso = Number(nuevaAsig.id_curso);
    const idMateria = Number(nuevaAsig.id_materia);
    if (!idCurso || !idMateria) return;
    if (asigPendientes.some((a) => a.id_curso === idCurso && a.id_materia === idMateria)) return;
    const cObj = cursos.find((c) => c.id_curso === idCurso);
    const mObj = materias.find((m) => m.id_materia === idMateria);
    setAsigPendientes([
      ...asigPendientes,
      {
        id_curso: idCurso,
        id_materia: idMateria,
        curso_nombre: cObj?.nombre || `Curso ${idCurso}`,
        materia_nombre: mObj?.nombre || `Materia ${idMateria}`,
      },
    ]);
  }

  function quitarAsigPrevia(idCurso, idMateria) {
    setAsigPendientes(asigPendientes.filter((a) => !(a.id_curso === idCurso && a.id_materia === idMateria)));
  }

  async function crear(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    setGuardando(true);
    try {
      const payload = {
        ...form,
        asignaciones: form.rol === 'profesor' ? asigPendientes : undefined,
        id_curso: form.rol === 'estudiante' ? Number(form.id_curso) : undefined,
      };
      const r = await crearUsuarioGlobal(payload);
      setMsg(r.mensaje);
      setForm({ ...FORM_INICIAL, rol: form.rol });
      setAsigPendientes([]);
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al registrar cuenta.');
    } finally {
      setGuardando(false);
    }
  }

  async function asignarInline(idProf) {
    setMsg('');
    setErr('');
    const sel = asigRapida[idProf] || { id_curso: cursos[0]?.id_curso || 5, id_materia: materias[0]?.id_materia || 4 };
    try {
      const r = await asignarProfesorAdmin(idProf, {
        id_curso: Number(sel.id_curso),
        id_materia: Number(sel.id_materia),
      });
      setMsg(r.mensaje);
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo asignar materia/curso.');
    }
  }

  async function quitarInline(idProf, idCurso, idMateria) {
    setMsg('');
    setErr('');
    try {
      const r = await quitarAsignacionAdmin(idProf, idCurso, idMateria);
      setMsg(r.mensaje);
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al quitar asignación.');
    }
  }

  async function toggleActivo(item) {
    await estadoCuentaGlobal('usuario', item.id, { activo: item.activo ? 0 : 1 });
    cargarTodo();
  }

  async function restablecerClave(item) {
    setMsg('');
    setErr('');
    setClaveTemp(null);
    const ok = window.confirm(
      `¿Restablecer la contraseña de ${item.primer_nombre} ${item.primer_apellido}?\n\n` +
      'Se generará una clave temporal, se cerrarán sus sesiones abiertas y deberá cambiarla al ingresar.'
    );
    if (!ok) return;
    try {
      const r = await restablecerContrasenaAdmin(item.id_usuario);
      setClaveTemp({
        correo: r.correo,
        clave: r.contrasena_temporal,
        nombre: `${item.primer_nombre} ${item.primer_apellido}`,
      });
      setMsg(r.mensaje);
      await cargarTodo();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo restablecer la contraseña.');
    }
  }

  async function desbloquear(item) {
    await estadoCuentaGlobal('usuario', item.id, { bloqueado: 0 });
    cargarTodo();
  }

  const q = busqueda.trim().toLowerCase();
  const usuariosFiltrados = usuarios.filter((u) =>
    `${u.primer_nombre} ${u.primer_apellido} ${u.correo} ${u.rol} ${u.especialidad || ''}`.toLowerCase().includes(q)
  );
  const estudiantesFiltrados = estudiantes.filter((e) =>
    `${e.primer_nombre} ${e.primer_apellido} ${e.correo} ${e.numero_documento || ''} ${e.curso_actual || ''}`.toLowerCase().includes(q)
  );

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Administración · Cuentas</div>
          <h3 className="fw-bold mb-1">Profesores y Gestión Global de Cuentas</h3>
          <p className="mb-0 text-muted small">
            Registra profesores con sus datos completos y asignaciones por materia/curso, personal administrativo y supervisa estudiantes.
          </p>
        </div>
        <div className="d-flex gap-2">
          <span className="badge badge-brand-soft px-3 py-2 rounded-pill">
            <i className="bi bi-person-workspace me-1"></i> {usuarios.filter((u) => u.rol === 'profesor').length} Profesores
          </span>
          <span className="badge badge-neutral px-3 py-2 rounded-pill">
            <i className="bi bi-mortarboard me-1"></i> {estudiantes.length} Estudiantes
          </span>
        </div>
      </div>

      {claveTemp && (
        <div className="alert alert-warning border-warning mb-0">
          <div className="fw-bold mb-1"><i className="bi bi-key-fill me-1"></i>Clave temporal para {claveTemp.nombre}</div>
          <div className="small mb-2">
            Usuario: <strong>{claveTemp.correo}</strong>. Esta clave se muestra una sola vez; entrégala por un canal seguro.
            Al ingresar, el sistema le exigirá cambiarla.
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <code className="fs-5 px-3 py-1 bg-white border rounded user-select-all">{claveTemp.clave}</code>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={() => navigator.clipboard?.writeText(claveTemp.clave)}
            >
              <i className="bi bi-clipboard me-1"></i>Copiar
            </button>
            <button type="button" className="btn btn-dark btn-sm" onClick={() => setClaveTemp(null)}>
              Ya la entregué, ocultar
            </button>
          </div>
        </div>
      )}

      {msg && (
        <div className="alert alert-success py-2 mb-0 d-flex align-items-center gap-2">
          <i className="bi bi-check-circle-fill"></i>
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="alert alert-danger py-2 mb-0 d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{err}</span>
        </div>
      )}

      {/* Formulario administrativo de alta */}
      <div className="card stat-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <div>
            <h5 className="fw-bold mb-0">Registrar Cuenta Institucional o Docente</h5>
            <small className="text-muted">
              Los estudiantes se registran públicamente en <code>/registro</code>; los profesores, coordinadores y admins se habilitan aquí.
            </small>
          </div>
          <div className="btn-group btn-group-sm" role="group">
            {[
              ['profesor', 'Profesor'],
              ['academia', 'Academia'],
              ['admin', 'Admin'],
              ['estudiante', 'Estudiante'],
            ].map(([rolVal, rolTxt]) => (
              <button
                key={rolVal}
                type="button"
                className={`btn ${form.rol === rolVal ? 'btn-primary fw-semibold' : 'btn-outline-secondary'}`}
                onClick={() => setForm({ ...form, rol: rolVal, tipo_documento: rolVal === 'estudiante' ? 'TI' : 'CC' })}
              >
                {rolTxt}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={crear} className="row g-3">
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
            <label className="form-label small fw-semibold">Tipo Doc. {form.rol === 'profesor' ? '*' : ''}</label>
            <select className="form-select form-select-sm" value={form.tipo_documento} onChange={(e) => setForm({ ...form, tipo_documento: e.target.value })}>
              <option value="CC">CC</option>
              <option value="CE">CE</option>
              <option value="PAS">PAS</option>
              <option value="TI">TI</option>
              <option value="RC">RC</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Número Documento {form.rol === 'profesor' ? '*' : ''}</label>
            <input
              className="form-control form-control-sm"
              placeholder="Documento"
              value={form.numero_documento}
              onChange={(e) => setForm({ ...form, numero_documento: e.target.value })}
              required={form.rol === 'profesor'}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Teléfono</label>
            <input className="form-control form-control-sm" placeholder="Celular / Tel" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Correo Institucional *</label>
            <input type="email" className="form-control form-control-sm" placeholder="usuario@institucion.edu.co" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Contraseña *</label>
            <input type="password" className="form-control form-control-sm" placeholder="Mín. 6 caracteres" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
          </div>

          {form.rol === 'profesor' && (
            <>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Especialidad Docente *</label>
                <input
                  className="form-control form-control-sm"
                  placeholder="Ej. Matemáticas y Física"
                  value={form.especialidad}
                  onChange={(e) => setForm({ ...form, especialidad: e.target.value })}
                  required
                />
              </div>

              <div className="col-md-8">
                <label className="form-label small fw-semibold">Asignar Materias y Cursos (opcional al crear)</label>
                <div className="d-flex flex-wrap gap-2">
                  <select className="form-select form-select-sm w-auto" value={nuevaAsig.id_materia} onChange={(e) => setNuevaAsig({ ...nuevaAsig, id_materia: e.target.value })}>
                    {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
                  </select>
                  <select className="form-select form-select-sm w-auto" value={nuevaAsig.id_curso} onChange={(e) => setNuevaAsig({ ...nuevaAsig, id_curso: e.target.value })}>
                    {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                  </select>
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={agregarAsigPrevia}>
                    <i className="bi bi-plus-circle me-1"></i>Añadir Asignación
                  </button>
                </div>
                {asigPendientes.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {asigPendientes.map((a) => (
                      <span key={`${a.id_curso}-${a.id_materia}`} className="chip-asignacion">
                        {a.materia_nombre} · {a.curso_nombre}
                        <button type="button" className="btn-close" style={{ fontSize: '0.55rem' }} onClick={() => quitarAsigPrevia(a.id_curso, a.id_materia)} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {form.rol === 'estudiante' && (
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Curso de Matrícula Inicial</label>
              <select className="form-select form-select-sm" value={form.id_curso} onChange={(e) => setForm({ ...form, id_curso: e.target.value })}>
                {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
              </select>
            </div>
          )}

          <div className="col-12 d-flex justify-content-end">
            <button type="submit" className="btn btn-primary px-4 fw-semibold" disabled={guardando}>
              {guardando ? 'Registrando...' : `Registrar ${form.rol.charAt(0).toUpperCase() + form.rol.slice(1)}`}
            </button>
          </div>
        </form>
      </div>

      {/* Buscador y pestañas */}
      <div className="card stat-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div className="nav nav-pills gap-2">
            <button
              type="button"
              className={`nav-link btn-sm ${tab === 'personal' ? 'active' : ''}`}
              onClick={() => setTab('personal')}
            >
              <i className="bi bi-person-badge me-1"></i> Profesores y Personal ({usuarios.length})
            </button>
            <button
              type="button"
              className={`nav-link btn-sm ${tab === 'estudiantes' ? 'active' : ''}`}
              onClick={() => setTab('estudiantes')}
            >
              <i className="bi bi-mortarboard me-1"></i> Estudiantes ({estudiantes.length})
            </button>
          </div>

          <div className="input-group input-group-sm" style={{ maxWidth: 300 }}>
            <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
            <input
              className="form-control"
              placeholder="Buscar por nombre, correo o curso..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        {tab === 'personal' ? (
          <div className="table-responsive">
            <table className="table table-modern align-middle mb-0">
              <thead>
                <tr>
                  <th>Usuario / Documento</th>
                  <th>Rol y Especialidad</th>
                  <th>Materias y Cursos Asignados (profesor_materia)</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((u) => {
                  const sel = asigRapida[u.id_usuario] || {
                    id_curso: String(cursos[0]?.id_curso || 5),
                    id_materia: String(materias[0]?.id_materia || 4),
                  };
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="fw-semibold">{u.primer_nombre} {u.segundo_nombre || ''} {u.primer_apellido}</div>
                        <div className="small text-muted">{u.correo}</div>
                        {u.numero_documento && (
                          <span className="badge bg-light text-dark border mt-1">
                            {u.tipo_documento || 'CC'} {u.numero_documento}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${u.rol === 'admin' ? 'badge-brand' : u.rol === 'profesor' ? 'badge-brand-soft' : 'badge-neutral'}`}>
                          {u.rol}
                        </span>
                        {u.especialidad && <div className="small text-muted mt-1">{u.especialidad}</div>}
                      </td>
                      <td style={{ minWidth: 310 }}>
                        {u.rol === 'profesor' ? (
                          <div className="vstack gap-2">
                            <div className="d-flex flex-wrap gap-1">
                              {(u.asignaciones || []).length === 0 ? (
                                <span className="text-muted small">Sin asignaciones todavía</span>
                              ) : (
                                u.asignaciones.map((a) => (
                                  <span key={`${a.id_curso}-${a.id_materia}`} className="chip-asignacion">
                                    {a.materia_nombre} · {a.curso_nombre}
                                    <button
                                      type="button"
                                      className="btn-close"
                                      style={{ fontSize: '0.52rem' }}
                                      title="Quitar asignación"
                                      onClick={() => quitarInline(u.id_usuario, a.id_curso, a.id_materia)}
                                    />
                                  </span>
                                ))
                              )}
                            </div>
                            <div className="d-flex flex-wrap gap-1">
                              <select
                                className="form-select form-select-sm w-auto"
                                value={sel.id_materia}
                                onChange={(e) => setAsigRapida({ ...asigRapida, [u.id_usuario]: { ...sel, id_materia: e.target.value } })}
                              >
                                {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
                              </select>
                              <select
                                className="form-select form-select-sm w-auto"
                                value={sel.id_curso}
                                onChange={(e) => setAsigRapida({ ...asigRapida, [u.id_usuario]: { ...sel, id_curso: e.target.value } })}
                              >
                                {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                              </select>
                              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => asignarInline(u.id_usuario)}>
                                + Asignar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="small text-muted">Gestión institucional</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${u.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                        {u.bloqueado ? <span className="badge bg-warning-subtle text-warning-emphasis ms-1">Bloqueado</span> : null}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActivo(u)}>
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>
                          {u.bloqueado ? (
                            <button className="btn btn-outline-primary btn-sm" onClick={() => desbloquear(u)}>Desbloquear</button>
                          ) : null}
                          {u.id_usuario !== yo?.id_usuario && (
                            <button className="btn btn-outline-warning btn-sm" title="Restablecer contraseña" onClick={() => restablecerClave(u)}>
                              <i className="bi bi-key"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-modern align-middle mb-0">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Documento</th>
                  <th>Curso Activo</th>
                  <th>Diagnóstico</th>
                  <th>Perlas</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {estudiantesFiltrados.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <div className="fw-semibold">{e.primer_nombre} {e.segundo_nombre || ''} {e.primer_apellido}</div>
                      <small className="text-muted">{e.correo}</small>
                    </td>
                    <td className="small">{e.tipo_documento || 'TI'} {e.numero_documento || '—'}</td>
                    <td><span className="badge badge-brand-soft">{e.curso_actual || 'Sin matrícula'}</span></td>
                    <td>
                      {e.diagnostico_puntaje !== null && e.diagnostico_puntaje !== undefined ? (
                        <span className="badge bg-success-subtle text-success">{e.diagnostico_puntaje}%</span>
                      ) : (
                        <span className="badge bg-warning-subtle text-warning-emphasis">Pendiente</span>
                      )}
                    </td>
                    <td><span className="badge badge-brand-soft"><i className="bi bi-gem me-1"></i>{e.perlas_disponibles}</span></td>
                    <td><span className={`badge ${e.activo ? 'bg-success' : 'bg-secondary'}`}>{e.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td className="d-flex gap-1">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActivo(e)}>
                        {e.activo ? 'Desactivar' : 'Activar'}
                      </button>
                      {e.bloqueado ? <button className="btn btn-outline-primary btn-sm" onClick={() => desbloquear(e)}>Desbloquear</button> : null}
                      <button className="btn btn-outline-warning btn-sm" title="Restablecer contraseña" onClick={() => restablecerClave(e)}>
                        <i className="bi bi-key"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

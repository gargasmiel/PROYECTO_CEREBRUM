import { useEffect, useState } from 'react';
import { getContenidoCatalogos } from '../../api/contenidoService';
import {
  asignarProfesor,
  crearProfesor,
  estadoProfesor,
  getProfesores,
  quitarAsignacion,
} from '../../api/academiaService';

const FORM_INICIAL = {
  primer_nombre: '',
  primer_apellido: '',
  tipo_documento: 'CC',
  numero_documento: '',
  correo: '',
  contrasena: '',
  telefono: '',
  especialidad: '',
};

export default function AcademiaProfesores() {
  const [profesores, setProfesores] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [asignacion, setAsignacion] = useState({ id_profesor: '', id_curso: '', id_materia: '' });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setError('');
      const [profesoresRes, catalogos] = await Promise.all([getProfesores(), getContenidoCatalogos()]);
      setProfesores(profesoresRes.profesores || []);
      setCursos(catalogos.cursos || []);
      setMaterias(catalogos.materias || []);
      setAsignacion((actual) => ({
        ...actual,
        id_profesor: actual.id_profesor || String(profesoresRes.profesores?.[0]?.id_usuario || ''),
        id_curso: actual.id_curso || String(catalogos.cursos?.[0]?.id_curso || ''),
        id_materia: actual.id_materia || String(catalogos.materias?.[0]?.id_materia || ''),
      }));
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudieron cargar los profesores y catálogos.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    let vigente = true;
    Promise.all([getProfesores(), getContenidoCatalogos()])
      .then(([profesoresRes, catalogos]) => {
        if (!vigente) return;
        const lista = profesoresRes.profesores || [];
        setError('');
        setProfesores(lista);
        setCursos(catalogos.cursos || []);
        setMaterias(catalogos.materias || []);
        setAsignacion((actual) => ({
          ...actual,
          id_profesor: actual.id_profesor || String(lista[0]?.id_usuario || ''),
          id_curso: actual.id_curso || String(catalogos.cursos?.[0]?.id_curso || ''),
          id_materia: actual.id_materia || String(catalogos.materias?.[0]?.id_materia || ''),
        }));
      })
      .catch((err) => {
        if (vigente) setError(err?.response?.data?.mensaje || 'No se pudieron cargar los profesores y catálogos.');
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => { vigente = false; };
  }, []);

  async function registrar(e) {
    e.preventDefault();
    setMensaje('');
    setError('');
    setGuardando(true);
    try {
      const resultado = await crearProfesor(form);
      setMensaje(resultado.mensaje);
      setForm(FORM_INICIAL);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo registrar al profesor.');
    } finally {
      setGuardando(false);
    }
  }

  async function guardarAsignacion(e) {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      const resultado = await asignarProfesor(asignacion.id_profesor, {
        id_curso: Number(asignacion.id_curso),
        id_materia: Number(asignacion.id_materia),
      });
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo guardar la asignación.');
    }
  }

  async function cambiarEstado(profesor) {
    setMensaje('');
    setError('');
    try {
      const resultado = await estadoProfesor(profesor.id_usuario, !profesor.activo);
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo actualizar el estado del profesor.');
    }
  }

  async function eliminarAsignacion(profesor, item) {
    setMensaje('');
    setError('');
    try {
      const resultado = await quitarAsignacion(profesor.id_usuario, item.id_curso, item.id_materia);
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo quitar la asignación.');
    }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Personal</div>
        <h3 className="fw-bold mb-1">Gestión de Profesores</h3>
        <p className="mb-0 text-muted small">Registra docentes, administra su estado y asigna cursos y materias.</p>
      </div>

      {mensaje && <div className="alert alert-success py-2 mb-0">{mensaje}</div>}
      {error && <div className="alert alert-danger py-2 mb-0">{error}</div>}

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Registrar profesor</h5>
        <form onSubmit={registrar} className="row g-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Primer nombre *</label>
            <input className="form-control" value={form.primer_nombre} onChange={(e) => setForm({ ...form, primer_nombre: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Primer apellido *</label>
            <input className="form-control" value={form.primer_apellido} onChange={(e) => setForm({ ...form, primer_apellido: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Tipo de documento *</label>
            <select className="form-select" value={form.tipo_documento} onChange={(e) => setForm({ ...form, tipo_documento: e.target.value })}>
              {['CC', 'CE', 'PAS', 'TI', 'RC'].map((tipo) => <option key={tipo}>{tipo}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Número de documento *</label>
            <input className="form-control" value={form.numero_documento} onChange={(e) => setForm({ ...form, numero_documento: e.target.value })} required />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Correo *</label>
            <input type="email" className="form-control" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Contraseña *</label>
            <input type="password" minLength="6" className="form-control" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Teléfono</label>
            <input className="form-control" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Especialidad</label>
            <input className="form-control" value={form.especialidad} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} />
          </div>
          <div className="col-12">
            <button className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Registrar profesor'}
            </button>
          </div>
        </form>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Asignar curso y materia</h5>
        <form onSubmit={guardarAsignacion} className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Profesor</label>
            <select className="form-select" value={asignacion.id_profesor} onChange={(e) => setAsignacion({ ...asignacion, id_profesor: e.target.value })} required>
              <option value="">Selecciona un profesor</option>
              {profesores.map((p) => <option key={p.id_usuario} value={p.id_usuario}>{p.primer_nombre} {p.primer_apellido}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Curso</label>
            <select className="form-select" value={asignacion.id_curso} onChange={(e) => setAsignacion({ ...asignacion, id_curso: e.target.value })} required>
              <option value="">Selecciona un curso</option>
              {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Materia</label>
            <select className="form-select" value={asignacion.id_materia} onChange={(e) => setAsignacion({ ...asignacion, id_materia: e.target.value })} required>
              <option value="">Selecciona una materia</option>
              {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
            </select>
          </div>
          <div className="col-md-2"><button className="btn btn-outline-primary w-100" disabled={!profesores.length}>Asignar</button></div>
        </form>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Profesores registrados ({profesores.length})</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Profesor</th><th>Correo</th><th>Especialidad</th><th>Asignaciones</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {profesores.map((p) => (
                <tr key={p.id_usuario}>
                  <td className="fw-semibold">{p.primer_nombre} {p.segundo_nombre || ''} {p.primer_apellido} {p.segundo_apellido || ''}</td>
                  <td>{p.correo}</td>
                  <td>{p.especialidad || 'General'}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {(p.asignaciones || []).map((a) => (
                        <button
                          key={a.id_asignacion}
                          type="button"
                          className="badge badge-neutral border-0"
                          title="Quitar asignación"
                          onClick={() => eliminarAsignacion(p, a)}
                        >
                          {a.curso_nombre} · {a.materia_nombre} ×
                        </button>
                      ))}
                      {!p.asignaciones?.length && <span className="text-muted small">Sin asignaciones</span>}
                    </div>
                  </td>
                  <td><span className={`badge ${p.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                  <td><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => cambiarEstado(p)}>{p.activo ? 'Desactivar' : 'Activar'}</button></td>
                </tr>
              ))}
              {!cargando && profesores.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No hay profesores registrados.</td></tr>}
              {cargando && <tr><td colSpan="6" className="text-center text-muted py-4">Cargando profesores...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

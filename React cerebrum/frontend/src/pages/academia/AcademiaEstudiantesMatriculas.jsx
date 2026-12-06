import { useEffect, useState } from 'react';
import { getContenidoCatalogos } from '../../api/contenidoService';
import {
  crearEstudianteAcademia,
  crearMatricula,
  estadoEstudianteAcademia,
  getEstudiantesAcademia,
  getMatriculas,
  promoverMatricula,
} from '../../api/academiaService';

const ANIO_ACTUAL = new Date().getFullYear();

const ESTUDIANTE_INICIAL = {
  primer_nombre: '',
  primer_apellido: '',
  tipo_documento: 'TI',
  numero_documento: '',
  correo: '',
  contrasena: '',
  telefono: '',
};

export default function AcademiaEstudiantesMatriculas() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [estudiante, setEstudiante] = useState(ESTUDIANTE_INICIAL);
  const [matricula, setMatricula] = useState({ id_estudiante: '', id_curso: '', anio_lectivo: String(ANIO_ACTUAL) });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    try {
      setError('');
      const [estudiantesRes, matriculasRes, catalogos] = await Promise.all([
        getEstudiantesAcademia(),
        getMatriculas(),
        getContenidoCatalogos(),
      ]);
      setEstudiantes(estudiantesRes.estudiantes || []);
      setMatriculas(matriculasRes.matriculas || []);
      setCursos(catalogos.cursos || []);
      setMatricula((actual) => ({
        ...actual,
        id_estudiante: actual.id_estudiante || String(estudiantesRes.estudiantes?.find((e) => e.activo)?.id_usuario || ''),
        id_curso: actual.id_curso || String(catalogos.cursos?.[0]?.id_curso || ''),
      }));
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudieron cargar estudiantes y matrículas.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    let vigente = true;
    Promise.all([getEstudiantesAcademia(), getMatriculas(), getContenidoCatalogos()])
      .then(([estudiantesRes, matriculasRes, catalogos]) => {
        if (!vigente) return;
        const lista = estudiantesRes.estudiantes || [];
        setError('');
        setEstudiantes(lista);
        setMatriculas(matriculasRes.matriculas || []);
        setCursos(catalogos.cursos || []);
        setMatricula((actual) => ({
          ...actual,
          id_estudiante: actual.id_estudiante || String(lista.find((item) => item.activo)?.id_usuario || ''),
          id_curso: actual.id_curso || String(catalogos.cursos?.[0]?.id_curso || ''),
        }));
      })
      .catch((err) => {
        if (vigente) setError(err?.response?.data?.mensaje || 'No se pudieron cargar estudiantes y matrículas.');
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => { vigente = false; };
  }, []);

  async function registrarEstudiante(e) {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      const resultado = await crearEstudianteAcademia(estudiante);
      setMensaje(resultado.mensaje);
      setEstudiante(ESTUDIANTE_INICIAL);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo registrar al estudiante.');
    }
  }

  async function matricular(e) {
    e.preventDefault();
    setMensaje('');
    setError('');
    try {
      const resultado = await crearMatricula({
        ...matricula,
        id_estudiante: Number(matricula.id_estudiante),
        id_curso: Number(matricula.id_curso),
        anio_lectivo: Number(matricula.anio_lectivo),
      });
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo crear la matrícula.');
    }
  }

  async function cambiarEstado(item) {
    setMensaje('');
    setError('');
    try {
      const resultado = await estadoEstudianteAcademia(item.id_usuario, !item.activo);
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo actualizar el estado del estudiante.');
    }
  }

  async function promover(item) {
    setMensaje('');
    setError('');
    try {
      const resultado = await promoverMatricula(item.id_matricula);
      setMensaje(resultado.mensaje);
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo promover la matrícula.');
    }
  }

  const estudiantesActivos = estudiantes.filter((item) => item.activo);

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Comunidad</div>
        <h3 className="fw-bold mb-1">Estudiantes y Matrículas</h3>
        <p className="mb-0 text-muted small">Registra estudiantes, crea matrículas por curso y consulta su estado académico.</p>
      </div>

      {mensaje && <div className="alert alert-success py-2 mb-0">{mensaje}</div>}
      {error && <div className="alert alert-danger py-2 mb-0">{error}</div>}

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card stat-card p-4 h-100">
            <h5 className="fw-bold mb-3">Registrar estudiante</h5>
            <form onSubmit={registrarEstudiante} className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Primer nombre *</label>
                <input className="form-control" value={estudiante.primer_nombre} onChange={(e) => setEstudiante({ ...estudiante, primer_nombre: e.target.value })} required />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Primer apellido *</label>
                <input className="form-control" value={estudiante.primer_apellido} onChange={(e) => setEstudiante({ ...estudiante, primer_apellido: e.target.value })} required />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">Tipo de documento *</label>
                <select className="form-select" value={estudiante.tipo_documento} onChange={(e) => setEstudiante({ ...estudiante, tipo_documento: e.target.value })}>
                  {['TI', 'CC', 'CE', 'PAS', 'RC'].map((tipo) => <option key={tipo}>{tipo}</option>)}
                </select>
              </div>
              <div className="col-sm-8">
                <label className="form-label small fw-semibold">Número de documento *</label>
                <input className="form-control" value={estudiante.numero_documento} onChange={(e) => setEstudiante({ ...estudiante, numero_documento: e.target.value })} required />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Correo *</label>
                <input type="email" className="form-control" value={estudiante.correo} onChange={(e) => setEstudiante({ ...estudiante, correo: e.target.value })} required />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Contraseña *</label>
                <input type="password" minLength="6" className="form-control" value={estudiante.contrasena} onChange={(e) => setEstudiante({ ...estudiante, contrasena: e.target.value })} required />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Teléfono</label>
                <input className="form-control" value={estudiante.telefono} onChange={(e) => setEstudiante({ ...estudiante, telefono: e.target.value })} />
              </div>
              <div className="col-12"><button className="btn btn-primary">Registrar estudiante</button></div>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card stat-card p-4 h-100">
            <h5 className="fw-bold mb-3">Crear matrícula</h5>
            <form onSubmit={matricular} className="vstack gap-3">
              <div>
                <label className="form-label small fw-semibold">Estudiante activo</label>
                <select className="form-select" value={matricula.id_estudiante} onChange={(e) => setMatricula({ ...matricula, id_estudiante: e.target.value })} required>
                  <option value="">Selecciona un estudiante</option>
                  {estudiantesActivos.map((item) => <option key={item.id_usuario} value={item.id_usuario}>{item.primer_nombre} {item.primer_apellido} · {item.correo}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Curso</label>
                <select className="form-select" value={matricula.id_curso} onChange={(e) => setMatricula({ ...matricula, id_curso: e.target.value })} required>
                  <option value="">Selecciona un curso</option>
                  {cursos.map((curso) => <option key={curso.id_curso} value={curso.id_curso}>{curso.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Año lectivo</label>
                <input type="number" min="2000" max="2200" className="form-control" value={matricula.anio_lectivo} onChange={(e) => setMatricula({ ...matricula, anio_lectivo: e.target.value })} required />
              </div>
              <button className="btn btn-primary" disabled={!estudiantesActivos.length || !cursos.length}>Crear matrícula</button>
            </form>
          </div>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Estudiantes ({estudiantes.length})</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Correo</th><th>Curso actual</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {estudiantes.map((item) => (
                <tr key={item.id_usuario}>
                  <td className="fw-semibold">{item.primer_nombre} {item.primer_apellido}</td>
                  <td>{item.correo}</td>
                  <td>{item.curso_actual || 'Sin matrícula activa'}</td>
                  <td><span className={`badge ${item.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span></td>
                  <td><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => cambiarEstado(item)}>{item.activo ? 'Desactivar' : 'Activar'}</button></td>
                </tr>
              ))}
              {!cargando && estudiantes.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">No hay estudiantes registrados.</td></tr>}
              {cargando && <tr><td colSpan="5" className="text-center text-muted py-4">Cargando estudiantes...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Matrículas ({matriculas.length})</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Curso</th><th>Año</th><th>Nota</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {matriculas.map((item) => (
                <tr key={item.id_matricula}>
                  <td>{item.estudiante_nombre}<br /><small className="text-muted">{item.estudiante_correo}</small></td>
                  <td>{item.curso_nombre}</td>
                  <td>{item.anio_lectivo}</td>
                  <td>{Number(item.nota_curso ?? 0).toFixed(2)}</td>
                  <td><span className={`badge ${item.estado === 'activa' ? 'bg-success-subtle text-success' : 'badge-neutral'}`}>{item.estado}</span></td>
                  <td>{item.estado === 'activa' && Number(item.numero_grado) < 11 && (
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => promover(item)}>Promover</button>
                  )}</td>
                </tr>
              ))}
              {!cargando && matriculas.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No hay matrículas para mostrar.</td></tr>}
              {cargando && <tr><td colSpan="6" className="text-center text-muted py-4">Cargando matrículas...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

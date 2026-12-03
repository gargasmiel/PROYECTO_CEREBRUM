import { useEffect, useState } from 'react';
import {
  getEstudiantesAcademia, crearEstudianteAcademia, estadoEstudianteAcademia,
  getMatriculas, crearMatricula, promoverMatricula,
} from '../../api/academiaService';
import { getContenidoCatalogos } from '../../api/contenidoService';

export default function AcademiaEstudiantesMatriculas() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [fEst, setFEst] = useState({
    primer_nombre: '', primer_apellido: '', tipo_documento: 'TI', numero_documento: '', correo: '', contrasena: '', telefono: '',
  });
  const [fMat, setFMat] = useState(() => ({ id_estudiante: '', id_curso: '5', anio_lectivo: new Date().getFullYear() }));
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = async () => {
    const [eData, mData, cat] = await Promise.all([getEstudiantesAcademia(), getMatriculas(), getContenidoCatalogos()]);
    setEstudiantes(eData.estudiantes || []);
    setMatriculas(mData.matriculas || []);
    setCursos(cat.cursos || []);
  };
  useEffect(() => {
    Promise.all([getEstudiantesAcademia(), getMatriculas(), getContenidoCatalogos()]).then(([eData, mData, cat]) => {
      setEstudiantes(eData.estudiantes || []);
      setMatriculas(mData.matriculas || []);
      setCursos(cat.cursos || []);
    });
  }, []);

  async function submitEst(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const r = await crearEstudianteAcademia(fEst);
      setMsg(r.mensaje);
      setFEst({ primer_nombre: '', primer_apellido: '', tipo_documento: 'TI', numero_documento: '', correo: '', contrasena: '', telefono: '' });
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al crear estudiante.'); }
  }

  async function submitMat(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const r = await crearMatricula(fMat);
      setMsg(r.mensaje);
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al matricular estudiante.'); }
  }

  async function promover(idMatricula) {
    setMsg(''); setErr('');
    try {
      const r = await promoverMatricula(idMatricula);
      setMsg(r.mensaje);
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'No se pudo promover.'); }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Matrículas</div>
        <h3 className="fw-bold mb-1">Estudiantes y Matrículas por Curso (1°–11°)</h3>
        <p className="mb-0 text-muted small">Registra estudiantes, administra matrículas y promueve de grado para habilitar comparativos diagnósticos.</p>
      </div>

      {msg && <div className="alert alert-success py-2 mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}

      <div className="row g-3">
        <div className="col-lg-4 vstack gap-3">
          <div className="card stat-card p-4">
            <h6 className="fw-bold mb-3">Registrar Estudiante</h6>
            <form onSubmit={submitEst} className="vstack gap-2">
              <input className="form-control form-control-sm" placeholder="Primer Nombre *" value={fEst.primer_nombre} onChange={(e) => setFEst({ ...fEst, primer_nombre: e.target.value })} required />
              <input className="form-control form-control-sm" placeholder="Primer Apellido *" value={fEst.primer_apellido} onChange={(e) => setFEst({ ...fEst, primer_apellido: e.target.value })} required />
              <div className="row g-2">
                <div className="col-4">
                  <select className="form-select form-select-sm" value={fEst.tipo_documento} onChange={(e) => setFEst({ ...fEst, tipo_documento: e.target.value })}>
                    <option value="TI">TI</option>
                    <option value="CC">CC</option>
                    <option value="RC">RC</option>
                    <option value="CE">CE</option>
                    <option value="PAS">PAS</option>
                  </select>
                </div>
                <div className="col-8"><input className="form-control form-control-sm" placeholder="Documento *" value={fEst.numero_documento} onChange={(e) => setFEst({ ...fEst, numero_documento: e.target.value })} required /></div>
              </div>
              <input type="email" className="form-control form-control-sm" placeholder="Correo de login *" value={fEst.correo} onChange={(e) => setFEst({ ...fEst, correo: e.target.value })} required />
              <input type="password" className="form-control form-control-sm" placeholder="Contraseña *" value={fEst.contrasena} onChange={(e) => setFEst({ ...fEst, contrasena: e.target.value })} required />
              <button className="btn btn-primary btn-sm fw-semibold mt-1">Registrar Estudiante</button>
            </form>
          </div>

          <div className="card stat-card p-4">
            <h6 className="fw-bold mb-3">Matricular en Curso (1° a 11°)</h6>
            <form onSubmit={submitMat} className="vstack gap-2">
              <select className="form-select form-select-sm" value={fMat.id_estudiante} onChange={(e) => setFMat({ ...fMat, id_estudiante: e.target.value })} required>
                <option value="">Selecciona estudiante...</option>
                {estudiantes.filter((e) => e.activo).map((e) => (
                  <option key={e.id_estudiante} value={e.id_estudiante}>{e.primer_nombre} {e.primer_apellido} ({e.numero_documento})</option>
                ))}
              </select>
              <select className="form-select form-select-sm" value={fMat.id_curso} onChange={(e) => setFMat({ ...fMat, id_curso: e.target.value })}>
                {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
              </select>
              <input type="number" className="form-control form-control-sm" value={fMat.anio_lectivo} onChange={(e) => setFMat({ ...fMat, anio_lectivo: e.target.value })} />
              <button className="btn btn-success btn-sm fw-semibold mt-1">Matricular</button>
            </form>
          </div>
        </div>

        <div className="col-lg-8 vstack gap-3">
          <div className="card stat-card p-4">
            <h6 className="fw-bold mb-3">Matrículas Registradas ({matriculas.length})</h6>
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead><tr><th>Estudiante</th><th>Curso</th><th>Año</th><th>Promedio</th><th>Diag.</th><th>Estado</th><th>Acción</th></tr></thead>
                <tbody>
                  {matriculas.map((m) => (
                    <tr key={m.id_matricula}>
                      <td className="small fw-semibold">{m.estudiante_nombre}</td>
                      <td>{m.curso_nombre}</td>
                      <td>{m.anio_lectivo}</td>
                      <td className="fw-bold">{Number(m.nota_curso ?? 0).toFixed(2)}</td>
                      <td><span className={`badge ${m.tiene_diagnostico ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning-emphasis'}`}>{m.tiene_diagnostico ? 'Sí' : 'Pendiente'}</span></td>
                      <td><span className={`badge ${m.estado === 'activa' ? 'bg-success' : 'bg-secondary'}`}>{m.estado}</span></td>
                      <td>
                        {m.estado === 'activa' && m.numero_grado < 11 && (
                          <button className="btn btn-outline-primary btn-sm" onClick={() => promover(m.id_matricula)}>
                            Promover a {m.numero_grado + 1}°
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card stat-card p-4">
            <h6 className="fw-bold mb-3">Estudiantes Afiliados ({estudiantes.length})</h6>
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead><tr><th>Nombre</th><th>Documento / Correo</th><th>Curso</th><th>Perlas</th><th>Estado</th></tr></thead>
                <tbody>
                  {estudiantes.map((e) => (
                    <tr key={e.id_estudiante}>
                      <td className="small fw-semibold">{e.primer_nombre} {e.primer_apellido}</td>
                      <td className="small">{e.tipo_documento} {e.numero_documento} · {e.correo}</td>
                      <td className="small">{e.curso_actual || 'Sin matrícula'}</td>
                      <td><span className="badge badge-brand-soft">{e.perlas_disponibles}</span></td>
                      <td>
                        <button className={`btn btn-sm ${e.activo ? 'btn-outline-danger' : 'btn-outline-success'}`} onClick={() => estadoEstudianteAcademia(e.id_estudiante, e.activo ? 0 : 1).then(cargar)}>
                          {e.activo ? 'Desactivar' : 'Activar'}
                        </button>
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

import { useEffect, useState } from 'react';
import {
  getProfesores, crearProfesor, estadoProfesor, asignarProfesor, quitarAsignacion,
} from '../../api/academiaService';
import { getContenidoCatalogos } from '../../api/contenidoService';

export default function AcademiaProfesores() {
  const [profesores, setProfesores] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState({
    primer_nombre: '', primer_apellido: '', tipo_documento: 'CC', numero_documento: '',
    correo: '', contrasena: '', telefono: '', especialidad: '',
  });
  const [asig, setAsig] = useState({ id_usuario: '', id_curso: '5', id_materia: '4' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = async () => {
    const [pData, cat] = await Promise.all([getProfesores(), getContenidoCatalogos()]);
    setProfesores(pData.profesores || []);
    setCursos(cat.cursos || []);
    setMaterias(cat.materias || []);
  };
  useEffect(() => {
    Promise.all([getProfesores(), getContenidoCatalogos()]).then(([pData, cat]) => {
      setProfesores(pData.profesores || []);
      setCursos(cat.cursos || []);
      setMaterias(cat.materias || []);
    });
  }, []);

  async function submitProf(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const r = await crearProfesor(form);
      setMsg(r.mensaje);
      setForm({ primer_nombre: '', primer_apellido: '', tipo_documento: 'CC', numero_documento: '', correo: '', contrasena: '', telefono: '', especialidad: '' });
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al registrar profesor.'); }
  }

  async function submitAsig(e) {
    e.preventDefault();
    if (!asig.id_usuario) return;
    const r = await asignarProfesor(asig.id_usuario, { id_curso: asig.id_curso, id_materia: asig.id_materia });
    setMsg(r.mensaje);
    cargar();
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Docentes</div>
        <h3 className="fw-bold mb-1">Gestión de Profesores y Asignaciones</h3>
        <p className="mb-0 text-muted small">Vincula cada docente directamente a sus materias y cursos escolares (1°–11°).</p>
      </div>

      {msg && <div className="alert alert-success py-2 mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}

      <div className="row g-3">
        <div className="col-lg-4 vstack gap-3">
          <div className="card stat-card p-4">
            <h5 className="fw-bold mb-3">Nuevo Profesor</h5>
            <form onSubmit={submitProf} className="vstack gap-2">
              <input className="form-control form-control-sm" placeholder="Primer Nombre *" value={form.primer_nombre} onChange={(e) => setForm({ ...form, primer_nombre: e.target.value })} required />
              <input className="form-control form-control-sm" placeholder="Primer Apellido *" value={form.primer_apellido} onChange={(e) => setForm({ ...form, primer_apellido: e.target.value })} required />
              <div className="row g-2">
                <div className="col-4">
                  <select className="form-select form-select-sm" value={form.tipo_documento} onChange={(e) => setForm({ ...form, tipo_documento: e.target.value })}>
                    <option value="CC">CC</option>
                    <option value="CE">CE</option>
                    <option value="PAS">PAS</option>
                  </select>
                </div>
                <div className="col-8"><input className="form-control form-control-sm" placeholder="Documento *" value={form.numero_documento} onChange={(e) => setForm({ ...form, numero_documento: e.target.value })} required /></div>
              </div>
              <input type="email" className="form-control form-control-sm" placeholder="Correo institucional *" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
              <input type="password" className="form-control form-control-sm" placeholder="Contraseña *" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
              <input className="form-control form-control-sm" placeholder="Especialidad *" value={form.especialidad} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} required />
              <button className="btn btn-primary btn-sm fw-semibold mt-1">Registrar Profesor</button>
            </form>
          </div>

          <div className="card stat-card p-4">
            <h6 className="fw-bold mb-3">Asignar Curso y Materia</h6>
            <form onSubmit={submitAsig} className="vstack gap-2">
              <select className="form-select form-select-sm" value={asig.id_usuario} onChange={(e) => setAsig({ ...asig, id_usuario: e.target.value })} required>
                <option value="">Selecciona profesor...</option>
                {profesores.filter((p) => p.activo).map((p) => (
                  <option key={p.id_usuario} value={p.id_usuario}>{p.primer_nombre} {p.primer_apellido}</option>
                ))}
              </select>
              <select className="form-select form-select-sm" value={asig.id_curso} onChange={(e) => setAsig({ ...asig, id_curso: e.target.value })}>
                {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
              </select>
              <select className="form-select form-select-sm" value={asig.id_materia} onChange={(e) => setAsig({ ...asig, id_materia: e.target.value })}>
                {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
              </select>
              <button className="btn btn-outline-primary btn-sm fw-semibold mt-1">Asignar</button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card stat-card p-4">
            <h5 className="fw-bold mb-3">Profesores y Asignaciones ({profesores.length})</h5>
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead><tr><th>Docente</th><th>Especialidad</th><th>Asignaciones (Curso · Materia)</th><th>Estado</th></tr></thead>
                <tbody>
                  {profesores.map((p) => (
                    <tr key={p.id_usuario}>
                      <td>
                        <div className="fw-semibold">{p.primer_nombre} {p.primer_apellido}</div>
                        <small className="text-muted">{p.correo}</small>
                      </td>
                      <td className="small">{p.especialidad}</td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {(p.asignaciones || []).map((a) => (
                            <span key={`${a.id_curso}-${a.id_materia}`} className="chip-asignacion">
                              {a.curso_nombre} · {a.materia_nombre}
                              <button type="button" className="btn-close" style={{ fontSize: '0.52rem' }} onClick={() => quitarAsignacion(p.id_usuario, a.id_curso, a.id_materia).then(cargar)}></button>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <button className={`btn btn-sm ${p.activo ? 'btn-outline-danger' : 'btn-outline-success'}`} onClick={() => estadoProfesor(p.id_usuario, p.activo ? 0 : 1).then(cargar)}>
                          {p.activo ? 'Desactivar' : 'Activar'}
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

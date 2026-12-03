import { useEffect, useState } from 'react';
import { getMateriasAdmin, crearMateriaAdmin, estadoMateriaAdmin } from '../../api/adminService';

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
];

export default function AdminMaterias() {
  const [materias, setMaterias] = useState([]);
  const [fMat, setFMat] = useState({ nombre: '', descripcion: '', icono: 'bi-book' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = () => {
    getMateriasAdmin().then((r) => setMaterias(r.materias || [])).catch(() => {});
  };

  useEffect(() => {
    getMateriasAdmin().then((r) => setMaterias(r.materias || [])).catch(() => {});
  }, []);

  async function guardarMateria(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await crearMateriaAdmin(fMat);
      setMsg(res.mensaje);
      setFMat({ nombre: '', descripcion: '', icono: 'bi-book' });
      cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al crear materia.');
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
        <span className="badge badge-brand-soft px-3 py-2 rounded-pill">
          {materias.length} Materias Registradas
        </span>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card stat-card p-4">
            <h5 className="fw-bold mb-3">Nueva Materia</h5>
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
              <button className="btn btn-primary fw-semibold">
                <i className="bi bi-plus-circle me-1"></i> Registrar Materia
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card stat-card p-4">
            <h5 className="fw-bold mb-3">Catálogo de Materias Curriculares</h5>
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead><tr><th>Materia</th><th>Descripción</th><th>Estado</th><th>Acción</th></tr></thead>
                <tbody>
                  {materias.map((m) => (
                    <tr key={m.id_materia}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="kpi-icon kpi-icon-brand" style={{ width: 36, height: 36, fontSize: '1rem' }}>
                            <i className={`bi ${m.icono || 'bi-book'}`}></i>
                          </span>
                          <span className="fw-semibold">{m.nombre}</span>
                        </div>
                      </td>
                      <td className="small text-muted">{m.descripcion}</td>
                      <td>
                        <span className={`badge ${m.activo ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                          {m.activo ? 'Activa' : 'Oculta'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => estadoMateriaAdmin(m.id_materia, m.activo ? 0 : 1).then(cargar)}
                        >
                          {m.activo ? 'Ocultar' : 'Activar'}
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

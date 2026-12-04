import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getContenidoCatalogos, getSeguimientoDocente } from '../../api/contenidoService';

export default function ProfesorDashboard() {
  const [asignaciones, setAsignaciones] = useState([]);
  const [seguimiento, setSeguimiento] = useState({ estudiantes: [], notas_recientes: [] });

  useEffect(() => {
    getContenidoCatalogos().then((r) => setAsignaciones(r.asignaciones || []));
    getSeguimientoDocente().then(setSeguimiento);
  }, []);

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Aula Docente</div>
          <h3 className="fw-bold mb-1">Panel del Profesor</h3>
          <p className="mb-0 text-muted small">
            Administra contenidos curriculares, Biblioteca, bancos ABCD y sigue las notas de tus estudiantes.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/profesor/contenidos" className="btn btn-primary btn-sm">
            Gestionar Contenidos
          </Link>
          <Link to="/profesor/seguimiento" className="btn btn-outline-primary btn-sm">
            Ver Notas
          </Link>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <div className="kpi-card h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-label">Cursos / Materias Asignados</div>
                <div className="kpi-value">{asignaciones.length}</div>
              </div>
              <span className="kpi-icon kpi-icon-brand"><i className="bi bi-journal-bookmark"></i></span>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="kpi-card h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-label">Estudiantes en tus Cursos</div>
                <div className="kpi-value">{seguimiento.estudiantes.length}</div>
              </div>
              <span className="kpi-icon kpi-icon-brand"><i className="bi bi-mortarboard"></i></span>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="kpi-card h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-label">Notas Registradas</div>
                <div className="kpi-value">{seguimiento.notas_recientes.length}</div>
              </div>
              <span className="kpi-icon kpi-icon-brand"><i className="bi bi-clipboard-check"></i></span>
            </div>
          </div>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Tus Asignaciones Curriculares</h5>
        <div className="d-flex flex-wrap gap-2">
          {asignaciones.length === 0 ? (
            <span className="text-muted small">El administrador o coordinación aún no te asigna materias/cursos.</span>
          ) : (
            asignaciones.map((a) => (
              <span key={a.id_asignacion || `${a.id_curso}-${a.id_materia}`} className="chip-asignacion">
                <i className="bi bi-book"></i> {a.curso_nombre} · {a.materia_nombre}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

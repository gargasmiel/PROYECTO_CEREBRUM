import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAcademiaDashboard } from '../../api/academiaService';

export default function AcademiaDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getAcademiaDashboard()
      .then(setData)
      .catch((err) => setError(err?.response?.data?.mensaje || 'No se pudo cargar el panel institucional.'));
  }, []);

  const totals = data?.totales || {};
  const metrics = [
    ['Profesores activos', totals.total_profesores ?? 0, 'bi-person-workspace'],
    ['Estudiantes activos', totals.total_estudiantes ?? 0, 'bi-mortarboard'],
    ['Matrículas activas', totals.matriculas_activas ?? 0, 'bi-card-checklist'],
    ['Materias', totals.total_materias ?? 0, 'bi-book-half'],
    ['Temas', totals.total_temas ?? 0, 'bi-journal-text'],
    ['Promedio institucional', Number(totals.promedio_institucional ?? 0).toFixed(2), 'bi-award'],
  ];

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Coordinación Académica</div>
          <h3 className="fw-bold mb-1">Panel Institucional</h3>
          <p className="mb-0 text-muted small">Resumen de estudiantes, docentes, currículo y resultados de la academia.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/academia/profesores" className="btn btn-primary btn-sm">Gestionar profesores</Link>
          <Link to="/academia/estudiantes" className="btn btn-outline-primary btn-sm">Ver matrículas</Link>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 mb-0">{error}</div>}

      <div className="row g-3">
        {metrics.map(([label, value, icon]) => (
          <div className="col-sm-6 col-lg-4" key={label}>
            <div className="kpi-card h-100">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div className="kpi-label">{label}</div>
                  <div className="kpi-value">{value}</div>
                </div>
                <span className="kpi-icon kpi-icon-brand"><i className={`bi ${icon}`}></i></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Resumen por curso</h5>
        <div className="table-responsive">
          <table className="table table-modern table-hover align-middle mb-0">
            <thead>
              <tr><th>Curso</th><th>Estudiantes activos</th><th>Promedio</th></tr>
            </thead>
            <tbody>
              {(data?.cursos_resumen || []).map((curso) => (
                <tr key={curso.id_curso}>
                  <td className="fw-semibold">{curso.curso_nombre}</td>
                  <td>{curso.estudiantes}</td>
                  <td>{Number(curso.promedio ?? 0).toFixed(2)}</td>
                </tr>
              ))}
              {data && (data.cursos_resumen || []).length === 0 && (
                <tr><td colSpan="3" className="text-center text-muted py-4">No hay cursos para mostrar.</td></tr>
              )}
              {!data && !error && (
                <tr><td colSpan="3" className="text-center text-muted py-4">Cargando resumen...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

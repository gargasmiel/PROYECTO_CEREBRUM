import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAcademiaDashboard } from '../../api/academiaService';

export default function AcademiaDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { getAcademiaDashboard().then(setData).catch(() => {}); }, []);

  const t = data?.totales || {};

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Coordinación Académica</div>
          <h3 className="fw-bold mb-1">Panel Institucional del Colegio</h3>
          <p className="mb-0 text-muted small">
            Supervisa profesores, estudiantes, matrículas 1°–11°, promociones y reportes de desempeño.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/academia/profesores" className="btn btn-primary btn-sm">Profesores</Link>
          <Link to="/academia/estudiantes" className="btn btn-outline-primary btn-sm">Matrículas</Link>
        </div>
      </div>

      <div className="row g-3">
        {[
          ['Profesores Activos', t.total_profesores ?? 0, 'bi-person-workspace'],
          ['Estudiantes Activos', t.total_estudiantes ?? 0, 'bi-people'],
          ['Matrículas Activas', t.matriculas_activas ?? 0, 'bi-mortarboard'],
          ['Temas / Subtemas', `${t.total_temas ?? 0} / ${t.total_subtemas ?? 0}`, 'bi-book'],
          ['Promedio Institucional', Number(t.promedio_institucional || 0).toFixed(2), 'bi-award'],
        ].map(([label, val, icon]) => (
          <div className="col-sm-6 col-md-4 col-xl" key={label}>
            <div className="kpi-card h-100">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div className="kpi-label">{label}</div>
                  <div className="kpi-value">{val}</div>
                </div>
                <span className="kpi-icon kpi-icon-brand">
                  <i className={`bi ${icon}`}></i>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Distribución por Curso Escolar (1° a 11°)</h5>
        <div className="table-responsive">
          <table className="table table-modern table-hover align-middle">
            <thead><tr><th>Curso</th><th>Estudiantes Matriculados</th><th style={{ minWidth: 180 }}>Promedio del Curso (0.00–5.00)</th></tr></thead>
            <tbody>
              {(data?.cursos_resumen || []).map((cr) => {
                const prom = Number(cr.promedio || 0);
                const pct = Math.min(100, Math.round((prom / 5) * 100));
                return (
                  <tr key={cr.id_curso}>
                    <td className="fw-semibold">{cr.curso_nombre}</td>
                    <td>{cr.estudiantes}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="progress flex-grow-1" style={{ height: 7 }}>
                          <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="fw-bold small">{prom.toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

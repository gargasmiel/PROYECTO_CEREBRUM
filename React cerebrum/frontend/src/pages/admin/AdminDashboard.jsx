import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDashboard } from '../../api/adminService';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [err, setErr] = useState('');
  useEffect(() => {
    getAdminDashboard()
      .then(setData)
      .catch(() => setErr('No se pudieron cargar las estadísticas del sistema.'))
      .finally(() => setCargando(false));
  }, []);

  const t = data?.totales || {};

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Administración</div>
          <h3 className="fw-bold mb-1">Panel Global del Sistema</h3>
          <p className="mb-0 text-muted small">
            Control general de cuentas, profesores, materias extensibles y cobertura en grados 1° a 11°.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/usuarios" className="btn btn-primary btn-sm">
            <i className="bi bi-person-plus-fill me-1"></i> Gestionar Profesores y Cuentas
          </Link>
          <Link to="/admin/materias" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-book-half me-1"></i> Materias
          </Link>
        </div>
      </div>

      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}

      <div className="row g-3">
        {[
          ['Profesores', t.total_profesores ?? 0, 'bi-person-workspace'],
          ['Estudiantes', t.total_estudiantes ?? 0, 'bi-mortarboard'],
          ['Matrículas Activas', t.matriculas_activas ?? 0, 'bi-card-checklist'],
          ['Coordinadores', t.total_coordinadores ?? 0, 'bi-building-gear'],
          ['Materias / Subtemas', `${t.total_materias ?? 0} / ${t.total_subtemas ?? 0}`, 'bi-book-half'],
          ['Promedio Global', Number(t.promedio_global || 0).toFixed(2), 'bi-award'],
        ].map(([label, val, icon]) => (
          <div className="col-sm-6 col-lg-4 col-xl-2" key={label}>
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
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="fw-bold mb-0">Cobertura Escolar por Curso (1° a 11°)</h5>
          <span className="badge badge-brand-soft rounded-pill px-3 py-2">
            <i className="bi bi-database-check me-1"></i> 11 Tablas · Diagnóstico Activo en Todos los Grados
          </span>
        </div>
        <div className="table-responsive">
          <table className="table table-modern table-hover align-middle">
            <thead>
              <tr>
                <th>Curso</th>
                <th>Nivel Escolar</th>
                <th>Estudiantes Activos</th>
                <th style={{ minWidth: 180 }}>Promedio (0.00–5.00)</th>
              </tr>
            </thead>
            <tbody>
              {!cargando && (data?.cursos_resumen || []).length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">No hay cursos con información todavía.</td>
                </tr>
              )}
              {(data?.cursos_resumen || []).map((c) => {
                const prom = Number(c.promedio || 0);
                const pct = Math.min(100, Math.round((prom / 5) * 100));
                return (
                  <tr key={c.id_curso}>
                    <td className="fw-semibold">{c.curso_nombre}</td>
                    <td><span className="badge badge-neutral text-capitalize">{c.nivel_escolar}</span></td>
                    <td><span className="fw-semibold">{c.estudiantes}</span></td>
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

import { useEffect, useState } from 'react';
import { getNotasEstudiante } from '../../api/estudianteService';

export default function EstudianteNotas() {
  const [data, setData] = useState(null);
  useEffect(() => { getNotasEstudiante().then(setData).catch(() => {}); }, []);

  if (!data) return <div className="text-muted py-4">Cargando boletín de notas...</div>;

  const matAct = data.matricula_actual;

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Campus Estudiantil · Calificaciones</div>
          <h3 className="fw-bold mb-1">Boletín Oficial de Notas (Escala 0.00–5.00)</h3>
          <p className="mb-0 text-muted small tabular-nums">
            {matAct?.curso_nombre} ({matAct?.anio_lectivo}) · Nota acumulada del curso:{' '}
            <strong className="text-primary">{Number(matAct?.nota_curso ?? 0).toFixed(2)}</strong>
          </p>
        </div>
        <button className="btn btn-outline-primary btn-sm no-print" onClick={() => window.print()}>
          <i className="bi bi-printer me-1"></i> Imprimir Boletín
        </button>
      </div>

      <div className="row g-3">
        {(data.promedios_materia || []).map((pm) => (
          <div className="col-sm-6 col-lg-3" key={pm.id_materia}>
            <div className="kpi-card border-top border-4 border-primary h-100">
              <div className="kpi-label">
                <i className={`bi ${pm.icono || 'bi-book'} me-1 text-primary`}></i> {pm.materia_nombre}
              </div>
              <div className={`kpi-value ${Number(pm.promedio) >= 4 ? 'text-success' : 'text-primary'}`}>
                {Number(pm.promedio).toFixed(2)}
              </div>
              <small className="text-muted">{pm.total_evaluaciones} intentos ({pm.porcentaje_promedio}%)</small>
            </div>
          </div>
        ))}
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Estructura Jerárquica: Curso, Materia, Tema y Subtema</h5>
        <div className="vstack gap-3">
          {(data.jerarquia || []).filter((m) => m.temas.length > 0).map((m) => (
            <div key={m.id_materia} className="border rounded-3 p-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0 fw-bold">{m.materia_nombre}</h6>
                <span className="badge badge-brand rounded-pill px-3 tabular-nums">Promedio Materia: {Number(m.promedio).toFixed(2)}</span>
              </div>

              <div className="vstack gap-2">
                {m.temas.map((t) => (
                  <div key={t.id_tema} className="bg-light rounded-3 p-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                      <div>
                        <strong>Tema {t.orden}: {t.nombre_tema}</strong>
                        <span className="ms-2 small text-muted tabular-nums">
                          Eval. Tema: {Number(t.nota_evaluacion).toFixed(2)} ({t.num_intentos_eval} intento{t.num_intentos_eval === 1 ? '' : 's'})
                        </span>
                      </div>
                      <div className="d-flex gap-2">
                        <span className={`badge ${t.evaluacion_aprobada ? 'bg-success' : 'badge-neutral'}`}>
                          {t.evaluacion_aprobada ? 'Tema Aprobado' : 'En progreso'}
                        </span>
                        <span className="badge badge-brand tabular-nums">Nota Tema: {Number(t.nota_tema).toFixed(2)}</span>
                      </div>
                    </div>

                    {t.subtemas.length > 0 && (
                      <div className="mt-2 ps-3 border-start border-2 d-flex flex-wrap gap-2">
                        {t.subtemas.map((s) => (
                          <span key={s.id_subtema} className={`badge tabular-nums ${s.aprobado ? 'bg-success-subtle text-success' : 'badge-neutral'}`}>
                            {s.nombre_subtema}: {Number(s.nota_subtema).toFixed(2)} ({s.mejor_porcentaje}% · {s.num_intento} int.)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Historial Completo de Intentos (Subtemas y Evaluaciones de Tema)</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle">
            <thead><tr><th>Materia</th><th>Tema / Subtema</th><th>Tipo</th><th>Intento</th><th>Porcentaje</th><th>Nota</th><th>Estado</th></tr></thead>
            <tbody>
              {(data.notas || []).map((n) => (
                <tr key={n.id_evaluacion}>
                  <td className="fw-semibold">{n.materia_nombre}</td>
                  <td className="small">
                    {n.nombre_tema}
                    {n.nombre_subtema ? ` / ${n.nombre_subtema}` : ''}
                  </td>
                  <td><span className="badge badge-neutral">{n.tipo}</span></td>
                  <td><span className="badge badge-neutral">#{n.num_intento || 1}</span></td>
                  <td>{n.porcentaje}%</td>
                  <td className="fw-bold">{Number(n.nota ?? 0).toFixed(2)}</td>
                  <td><span className={`badge ${n.aprobado ? 'bg-success' : 'bg-danger'}`}>{n.aprobado ? 'Aprobado (>=80%)' : 'Repite'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

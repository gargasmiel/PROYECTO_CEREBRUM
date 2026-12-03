import { useEffect, useState } from 'react';
import { getSeguimientoDocente } from '../../api/contenidoService';

export default function ProfesorSeguimiento() {
  const [data, setData] = useState({ estudiantes: [], notas_recientes: [] });
  useEffect(() => { getSeguimientoDocente().then(setData).catch(() => {}); }, []);

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Aula Docente · Calificaciones</div>
        <h3 className="fw-bold mb-1">Seguimiento Académico de Estudiantes</h3>
        <p className="mb-0 text-muted small">Consulta promedios por curso, resultados diagnósticos y cada intento registrado.</p>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Estudiantes Matriculados en tus Cursos</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Curso</th><th>Nota del Curso</th><th>Diagnóstico</th><th>Perlas / Racha</th></tr></thead>
            <tbody>
              {data.estudiantes.map((e) => (
                <tr key={e.id_matricula}>
                  <td className="fw-semibold">{e.estudiante_nombre}<br /><small className="text-muted fw-normal">{e.correo}</small></td>
                  <td>{e.curso_nombre} ({e.anio_lectivo})</td>
                  <td>
                    <span className="fw-bold">{Number(e.nota_curso ?? 0).toFixed(2)}</span>
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      {(e.notas_materias || []).filter((nm) => nm.total_evaluaciones > 0).map((nm) => (
                        <span key={nm.id_materia} className="badge bg-light text-dark border">
                          {nm.nombre}: {Number(nm.nota_materia).toFixed(2)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    {e.ultimo_diagnostico
                      ? <span className="badge bg-success-subtle text-success">{e.ultimo_diagnostico}%</span>
                      : <span className="badge bg-warning-subtle text-warning-emphasis">Pendiente</span>}
                  </td>
                  <td><span className="badge badge-brand-soft">{e.perlas_disponibles} · {e.racha_actual}d</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Calificaciones Recientes por Intento (Subtemas y Evaluaciones de Tema)</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Materia</th><th>Tema / Subtema</th><th>Intento</th><th>Porcentaje</th><th>Nota</th><th>Estado</th></tr></thead>
            <tbody>
              {data.notas_recientes.map((n) => (
                <tr key={n.id_evaluacion}>
                  <td className="small fw-semibold">{n.estudiante_nombre}</td>
                  <td className="small">{n.materia_nombre}</td>
                  <td className="small">
                    {n.nombre_tema}
                    {n.nombre_subtema ? ` / ${n.nombre_subtema}` : ' (Eval. Tema)'}
                  </td>
                  <td><span className="badge bg-light text-dark border">#{n.num_intento || 1}</span></td>
                  <td>{n.porcentaje}%</td>
                  <td className="fw-bold">{Number(n.nota ?? 0).toFixed(2)}</td>
                  <td><span className={`badge ${n.aprobado ? 'bg-success' : 'bg-danger'}`}>{n.aprobado ? 'Aprobado' : 'Repite'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

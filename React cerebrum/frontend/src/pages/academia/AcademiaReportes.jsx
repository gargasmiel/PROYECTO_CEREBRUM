import { useEffect, useState } from 'react';
import { getReportesAcademia } from '../../api/academiaService';

export default function AcademiaReportes() {
  const [data, setData] = useState({ notas: [], diagnosticos: [] });
  useEffect(() => { getReportesAcademia().then(setData).catch(() => {}); }, []);

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Reportes</div>
        <h3 className="fw-bold mb-1">Reportes de Notas Jerárquicas y Diagnósticos</h3>
        <p className="mb-0 text-muted small">Resultados consolidados por intento (escala 0.00–5.00) y encuestas diagnósticas de 15 preguntas.</p>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Histórico de Encuestas Diagnósticas por Curso (15 preguntas ABCD)</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead>
              <tr><th>Estudiante</th><th>Curso / Año</th><th>Global</th><th>Desglose Dinámico por Materia</th></tr>
            </thead>
            <tbody>
              {data.diagnosticos.map((d) => (
                <tr key={d.id_matricula}>
                  <td className="fw-semibold">{d.estudiante_nombre}</td>
                  <td>{d.curso_nombre} ({d.anio_lectivo})</td>
                  <td><strong>{d.puntaje_global}%</strong> ({d.aciertos_totales}/{d.total_preguntas || 15})</td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {(d.resultados_materias || []).map((rm) => (
                        <span key={rm.id_materia} className="badge bg-light text-dark border">
                          {rm.nombre}: {rm.porcentaje}% ({rm.aciertos}/{rm.total})
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Registro de Evaluaciones por Intento (Escala 0.00–5.00)</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead>
              <tr><th>Estudiante</th><th>Curso</th><th>Materia</th><th>Tema / Subtema</th><th>Intento</th><th>Porcentaje</th><th>Nota</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {data.notas.map((n) => (
                <tr key={n.id_evaluacion}>
                  <td className="small fw-semibold">{n.estudiante_nombre}</td>
                  <td className="small">{n.curso_nombre}</td>
                  <td className="small">{n.materia_nombre}</td>
                  <td className="small">
                    {n.nombre_tema}
                    {n.nombre_subtema ? ` / ${n.nombre_subtema}` : ' (Eval. Tema)'}
                  </td>
                  <td><span className="badge bg-light text-dark border">#{n.num_intento || 1}</span></td>
                  <td>{n.porcentaje}%</td>
                  <td className="fw-bold">{Number(n.nota ?? 0).toFixed(2)}</td>
                  <td><span className={`badge ${n.aprobado ? 'bg-success' : 'bg-danger'}`}>{n.aprobado ? 'Aprobado' : 'No aprobado'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

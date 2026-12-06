import { useEffect, useState } from 'react';
import { getReportesAcademia } from '../../api/academiaService';

export default function AcademiaReportes() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getReportesAcademia()
      .then(setData)
      .catch((err) => setError(err?.response?.data?.mensaje || 'No se pudieron cargar los reportes institucionales.'));
  }, []);

  return (
    <div className="vstack gap-4">
      <div className="page-header">
        <div className="section-eyebrow">Coordinación Académica · Seguimiento</div>
        <h3 className="fw-bold mb-1">Reportes y Notas</h3>
        <p className="mb-0 text-muted small">Consulta evaluaciones recientes y resultados de diagnósticos por matrícula.</p>
      </div>

      {error && <div className="alert alert-danger py-2 mb-0">{error}</div>}

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Evaluaciones registradas</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Curso</th><th>Materia</th><th>Tema / Subtema</th><th>Tipo</th><th>Intento</th><th>Nota</th><th>Estado</th></tr></thead>
            <tbody>
              {(data?.notas || []).map((item) => (
                <tr key={item.id_evaluacion}>
                  <td className="fw-semibold">{item.estudiante_nombre}</td>
                  <td>{item.curso_nombre}</td>
                  <td>{item.materia_nombre}</td>
                  <td>{item.nombre_tema}{item.nombre_subtema ? ` / ${item.nombre_subtema}` : ''}</td>
                  <td>{item.tipo}</td>
                  <td>#{item.num_intento || 1}</td>
                  <td>{Number(item.nota ?? 0).toFixed(2)} ({item.porcentaje}%)</td>
                  <td><span className={`badge ${item.aprobado ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{item.aprobado ? 'Aprobado' : 'En progreso'}</span></td>
                </tr>
              ))}
              {data && !(data.notas || []).length && <tr><td colSpan="8" className="text-center text-muted py-4">No hay evaluaciones registradas.</td></tr>}
              {!data && !error && <tr><td colSpan="8" className="text-center text-muted py-4">Cargando evaluaciones...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stat-card p-4">
        <h5 className="fw-bold mb-3">Diagnósticos por matrícula</h5>
        <div className="table-responsive">
          <table className="table table-modern align-middle mb-0">
            <thead><tr><th>Estudiante</th><th>Curso</th><th>Año lectivo</th><th>Puntaje</th><th>Respuestas</th><th>Resultados por materia</th></tr></thead>
            <tbody>
              {(data?.diagnosticos || []).map((item) => (
                <tr key={item.id_matricula}>
                  <td className="fw-semibold">{item.estudiante_nombre}</td>
                  <td>{item.curso_nombre}</td>
                  <td>{item.anio_lectivo}</td>
                  <td>{item.puntaje_global}%</td>
                  <td>{item.aciertos_totales} / {item.total_preguntas}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {(item.resultados_materias || []).map((materia, index) => (
                        <span className="badge badge-neutral" key={`${materia.materia_nombre || materia.nombre || 'materia'}-${index}`}>
                          {materia.materia_nombre || materia.nombre}: {materia.porcentaje ?? materia.puntaje ?? 0}%
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {data && !(data.diagnosticos || []).length && <tr><td colSpan="6" className="text-center text-muted py-4">No hay diagnósticos registrados.</td></tr>}
              {!data && !error && <tr><td colSpan="6" className="text-center text-muted py-4">Cargando diagnósticos...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

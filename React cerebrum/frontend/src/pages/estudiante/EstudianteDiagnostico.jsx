import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getDiagnostico, responderDiagnostico } from '../../api/estudianteService';
import { useAuth } from '../../context/useAuth';

export default function EstudianteDiagnostico() {
  const { recargarPerfil } = useAuth();
  const [searchParams] = useSearchParams();
  const esNuevoRegistro = searchParams.get('nuevo') === '1';

  const [data, setData] = useState(null);
  const [respuestas, setRespuestas] = useState({});
  const [resultado, setResultado] = useState(null);
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = () =>
    getDiagnostico()
      .then(setData)
      .catch((e) => setErr(e?.response?.data?.mensaje || 'Error cargando diagnóstico.'));

  useEffect(() => {
    cargar();
  }, []);

  async function enviar(e) {
    e.preventDefault();
    setErr('');
    const lista = (data?.preguntas || []).map((p) => ({
      id_pregunta: p.id_pregunta,
      opcion: respuestas[p.id_pregunta],
    }));
    if (lista.some((x) => !x.opcion)) {
      setErr('Responde las 15 preguntas ABCD antes de enviar tu encuesta diagnóstica.');
      return;
    }
    setEnviando(true);
    try {
      const res = await responderDiagnostico(lista);
      setResultado(res);
      await recargarPerfil();
      cargar();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al enviar diagnóstico.');
    } finally {
      setEnviando(false);
    }
  }

  function irAPregunta(idPreg) {
    document.getElementById(`preg-diag-${idPreg}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (!data) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5 text-muted gap-2">
        <div className="spinner-border spinner-border-sm text-primary"></div>
        Cargando encuesta diagnóstica...
      </div>
    );
  }

  const comp = data.comparativo;
  const totalPreg = data.preguntas?.length || 15;
  const contestadas = (data.preguntas || []).filter((p) => Boolean(respuestas[p.id_pregunta])).length;
  const pctProgreso = totalPreg > 0 ? Math.round((contestadas / totalPreg) * 100) : 0;

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Campus Estudiantil · Encuesta Diagnóstica (15 ABCD)</div>
          <h3 className="fw-bold mb-1">Diagnóstico Académico — {data.matricula?.curso_nombre}</h3>
          <p className="mb-0 text-muted small">
            Mide tu dominio inicial en Español, Sociales, Ciencias Naturales y Matemáticas para comparar tu progreso al avanzar de grado.
          </p>
        </div>
        {data.realizado && (
          <Link to="/estudiante/biblioteca" className="btn btn-primary btn-sm">
            Continuar a la Biblioteca
          </Link>
        )}
      </div>

      {esNuevoRegistro && !data.realizado && (
        <div className="card stat-card p-3 rounded-4 d-flex flex-row align-items-center gap-3" style={{ backgroundColor: '#F2ECF9', borderColor: '#DFD2F2' }}>
          <span className="kpi-icon badge-brand">
            <i className="bi bi-stars"></i>
          </span>
          <div>
            <div className="fw-bold">¡Matrícula creada en {data.matricula?.curso_nombre}!</div>
            <div className="small text-muted">
              Como primer paso, responde esta encuesta diagnóstica de 15 preguntas para establecer tu línea base de conocimientos.
            </div>
          </div>
        </div>
      )}

      {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}

      {resultado && (
        <div className="alert alert-success border rounded-4 mb-0">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h5 className="fw-bold mb-1">
                <i className="bi bi-check-circle-fill me-2"></i>¡Encuesta Diagnóstica Completada!
              </h5>
              <div>
                Aciertos totales: <strong>{resultado.aciertos_totales}/{resultado.total_preguntas || 15}</strong> ·
                Puntaje Global: <strong>{resultado.puntaje_global}%</strong>
                {resultado.perlas_ganadas > 0 && ` · Ganaste +${resultado.perlas_ganadas} Perlas`}
              </div>
            </div>
            <Link to="/estudiante/biblioteca" className="btn btn-primary fw-semibold">
              Ir a Biblioteca del Curso
            </Link>
          </div>
        </div>
      )}

      {data.realizado && data.diagnostico_actual && (
        <div className="card stat-card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h5 className="fw-bold mb-0">Resultado del Diagnóstico Actual ({data.matricula?.curso_nombre})</h5>
            <span className="badge badge-brand fs-6 px-3 py-2 rounded-pill tabular-nums">
              Puntaje Global: {data.diagnostico_actual.puntaje_global}%
            </span>
          </div>
          <div className="row g-3">
            {(data.diagnostico_actual.resultados_materias || []).map((rm) => (
              <div className="col-md-6 col-lg-3" key={rm.id_materia}>
                <div className="border rounded-3 p-3 h-100 bg-light">
                  <div className="kpi-label">{rm.nombre}</div>
                  <div className="fs-4 fw-bold text-primary my-1 tabular-nums">{rm.porcentaje}%</div>
                  <div className="progress mb-1" style={{ height: 6 }}>
                    <div className="progress-bar bg-primary" style={{ width: `${rm.porcentaje}%` }} />
                  </div>
                  <small className="text-muted">{rm.aciertos} de {rm.total} correctas</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {comp && (
        <div className="card stat-card p-4 border-start border-4 border-primary">
          <h5 className="fw-bold mb-3">
            <i className="bi bi-graph-up-arrow text-primary me-2"></i>
            Comparativo entre Cursos ({comp.curso_anterior} vs {comp.curso_actual})
          </h5>
          <div className="row g-2 text-center">
            <div className="col-6 col-md">
              <div className="border rounded-3 p-3 bg-light">
                <div className="kpi-label">Global</div>
                <div className={`fs-5 fw-bold mt-1 tabular-nums ${comp.delta_global >= 0 ? 'text-success' : 'text-danger'}`}>
                  {comp.delta_global >= 0 ? `+${comp.delta_global}%` : `${comp.delta_global}%`}
                </div>
              </div>
            </div>
            {(comp.deltas_materias || []).map((dm) => (
              <div className="col-6 col-md" key={dm.id_materia}>
                <div className="border rounded-3 p-3 bg-light">
                  <div className="kpi-label">{dm.nombre}</div>
                  <div className={`fs-5 fw-bold mt-1 tabular-nums ${dm.delta >= 0 ? 'text-success' : 'text-danger'}`}>
                    {dm.delta >= 0 ? `+${dm.delta}%` : `${dm.delta}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.historico?.length > 0 && (
        <div className="card stat-card p-4">
          <h5 className="fw-bold mb-3">Histórico de Diagnósticos por Curso</h5>
          <div className="table-responsive">
            <table className="table table-modern align-middle">
              <thead><tr><th>Curso / Año</th><th>Aciertos</th><th>Global</th><th>Resultados por Materia</th></tr></thead>
              <tbody>
                {data.historico.map((h) => (
                  <tr key={h.id_matricula}>
                    <td className="fw-semibold">{h.curso_nombre} ({h.anio_lectivo})</td>
                    <td>{h.aciertos_totales}/{h.total_preguntas || 15}</td>
                    <td><span className="badge badge-brand-soft fs-6">{h.puntaje_global}%</span></td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {(h.resultados_materias || []).map((rm) => (
                          <span key={rm.id_materia} className="badge badge-neutral">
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
      )}

      {!data.realizado && data.preguntas?.length > 0 && (
        <form onSubmit={enviar} className="vstack gap-3">
          <div className="card stat-card p-3 sticky-top" style={{ top: '4.3rem', zIndex: 1010 }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <span className="small fw-bold text-primary">
                Progreso del diagnóstico: {contestadas} de {totalPreg} respondidas
              </span>
              <span className="badge badge-brand-soft tabular-nums">{pctProgreso}%</span>
            </div>
            <div className="progress mb-2" style={{ height: 7 }}>
              <div className="progress-bar bg-primary" style={{ width: `${pctProgreso}%` }} />
            </div>
            <div className="d-flex flex-wrap gap-1">
              {data.preguntas.map((p, idx) => (
                <button
                  key={p.id_pregunta}
                  type="button"
                  onClick={() => irAPregunta(p.id_pregunta)}
                  className={`q-nav-pill ${respuestas[p.id_pregunta] ? 'respondida' : ''}`}
                  title={`Ir a pregunta ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {data.preguntas.map((p, idx) => (
            <div key={p.id_pregunta} id={`preg-diag-${p.id_pregunta}`} className="card stat-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="badge badge-brand rounded-pill">Pregunta {idx + 1} de {totalPreg}</span>
                <span className="badge badge-brand-soft rounded-pill">{p.materia_nombre}</span>
              </div>
              <p className="fw-semibold fs-6 mb-3">{p.enunciado}</p>
              <div className="row g-2">
                {['A', 'B', 'C', 'D'].map((letra) => {
                  const texto = p[`opcion_${letra.toLowerCase()}`];
                  const sel = respuestas[p.id_pregunta] === letra;
                  return (
                    <div className="col-md-6" key={letra}>
                      <div
                        className={`p-3 rounded-3 opcion-abcd ${sel ? 'seleccionada' : ''}`}
                        onClick={() => setRespuestas({ ...respuestas, [p.id_pregunta]: letra })}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <span className="opcion-letra">{letra}</span>
                          <span>{texto}</span>
                        </div>
                        {sel && <i className="bi bi-check-circle-fill text-primary fs-6"></i>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <button type="submit" className="btn btn-primary btn-lg py-3" disabled={enviando}>
            {enviando ? 'Calificando Encuesta Diagnóstica...' : 'Finalizar y Enviar Encuesta Diagnóstica'}
          </button>
        </form>
      )}
    </div>
  );
}

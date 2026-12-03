import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { iniciarSubtema, enviarSubtema, iniciarEvalTema, enviarEvalTema } from '../../api/estudianteService';
import { useAuth } from '../../context/useAuth';

export default function EstudianteEvaluacion() {
  const { tipo, id } = useParams(); // tipo: 'subtema' | 'tema'
  const { recargarPerfil } = useAuth();
  const [info, setInfo] = useState(null);
  const [preguntas, setPreguntas] = useState([]);
  const [respuestas, setRespuestas] = useState({});
  const [resultado, setResultado] = useState(null);
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [inicioMs] = useState(() => Date.now());

  useEffect(() => {
    const fn = tipo === 'tema' ? iniciarEvalTema(id) : iniciarSubtema(id);
    fn.then((r) => {
      setResultado(null);
      setRespuestas({});
      setErr('');
      setInfo(r);
      setPreguntas(r.preguntas || []);
    }).catch((e) => setErr(e?.response?.data?.mensaje || 'No se pudo cargar la evaluación.'));
  }, [tipo, id]);

  async function enviar(e) {
    e.preventDefault();
    setErr('');
    const lista = preguntas.map((p) => ({ id_pregunta: p.id_pregunta, opcion: respuestas[p.id_pregunta] }));
    if (lista.some((x) => !x.opcion)) {
      setErr('Responde las 10 preguntas ABCD antes de finalizar.');
      return;
    }
    setEnviando(true);
    try {
      const tiempo = Math.max(10, Math.round((Date.now() - inicioMs) / 1000));
      const res = tipo === 'tema'
        ? await enviarEvalTema(id, { respuestas: lista, tiempo_estudio_seg: tiempo })
        : await enviarSubtema(id, { respuestas: lista, bloque_usado: info?.bloque_usado || 1, tiempo_estudio_seg: tiempo });
      setResultado(res);
      await recargarPerfil();
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'Error al calificar evaluación.');
    } finally {
      setEnviando(false);
    }
  }

  function irAPregunta(idPreg) {
    document.getElementById(`preg-eval-${idPreg}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const total = preguntas.length || 10;
  const respondidas = preguntas.filter((p) => Boolean(respuestas[p.id_pregunta])).length;
  const pct = Math.round((respondidas / total) * 100);

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">
            Intento #{info?.numero_intento || 1} · Mínimo aprobatorio 80% (4.00 / 5.00)
          </div>
          <h3 className="fw-bold mb-1">
            {tipo === 'tema'
              ? `Evaluación Final del Tema: ${info?.tema?.nombre_tema || ''}`
              : `Práctica de Subtema: ${info?.subtema?.nombre_subtema || ''}`}
          </h3>
          <p className="mb-0 text-muted small">Todas las preguntas son de selección múltiple ABCD con retroalimentación inmediata.</p>
        </div>
        <Link to="/estudiante/ruta" className="btn btn-outline-primary btn-sm">
          Volver a Materias
        </Link>
      </div>

      {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}

      {resultado ? (
        <div className="vstack gap-3">
          <div className={`alert ${resultado.aprobado ? 'alert-success' : 'alert-warning'} border rounded-4 p-4`}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <h4 className="fw-bold mb-1">{resultado.mensaje}</h4>
                <div className="tabular-nums">
                  Intento <strong>#{resultado.num_intento}</strong> · Aciertos: <strong>{resultado.aciertos}/{resultado.total_preguntas}</strong> ({resultado.porcentaje}%) ·
                  Nota: <strong>{Number(resultado.nota).toFixed(2)} / 5.00</strong>
                  {resultado.perlas_ganadas > 0 && ` · +${resultado.perlas_ganadas} Perlas ganadas`}
                </div>
              </div>
              <Link to="/estudiante/ruta" className="btn btn-primary">
                Continuar Ruta
              </Link>
            </div>
          </div>

          {resultado.detalle.map((d, idx) => (
            <div key={d.id_pregunta} className={`card stat-card p-3 border-start border-4 ${d.es_correcta ? 'border-success' : 'border-danger'}`}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="fw-bold">{idx + 1}. {d.enunciado}</span>
                <span className={`badge ${d.es_correcta ? 'bg-success' : 'bg-danger'}`}>
                  {d.es_correcta ? 'Correcta' : 'Incorrecta'}
                </span>
              </div>
              <div className="small mt-1">
                Tu respuesta: <strong>{d.seleccionada}</strong> · Respuesta correcta: <strong className="text-success">{d.correcta}</strong>
              </div>
              <div className="small text-muted mt-1">{d.explicacion}</div>
            </div>
          ))}
        </div>
      ) : (
        preguntas.length > 0 && (
          <form onSubmit={enviar} className="vstack gap-3">
            <div className="card stat-card p-3 sticky-top" style={{ top: '4.3rem', zIndex: 1010 }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-bold text-primary">Respondidas: {respondidas} de {total} preguntas</span>
                <span className="badge badge-brand-soft tabular-nums">{pct}%</span>
              </div>
              <div className="progress mb-2" style={{ height: 7 }}>
                <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
              </div>
              <div className="d-flex flex-wrap gap-1">
                {preguntas.map((p, idx) => (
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

            {preguntas.map((p, idx) => (
              <div key={p.id_pregunta} id={`preg-eval-${p.id_pregunta}`} className="card stat-card p-4">
                <div className="fw-bold mb-3">
                  <span className="badge badge-brand rounded-pill me-2">{idx + 1}</span>
                  {p.enunciado}
                </div>
                <div className="row g-2">
                  {['A', 'B', 'C', 'D'].map((letra) => {
                    const sel = respuestas[p.id_pregunta] === letra;
                    return (
                      <div className="col-md-6" key={letra}>
                        <div
                          className={`p-3 rounded-3 opcion-abcd ${sel ? 'seleccionada' : ''}`}
                          onClick={() => setRespuestas({ ...respuestas, [p.id_pregunta]: letra })}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <span className="opcion-letra">{letra}</span>
                            <span>{p[`opcion_${letra.toLowerCase()}`]}</span>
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
              {enviando ? 'Calificando Evaluación...' : 'Calificar Evaluación ABCD'}
            </button>
          </form>
        )
      )}
    </div>
  );
}

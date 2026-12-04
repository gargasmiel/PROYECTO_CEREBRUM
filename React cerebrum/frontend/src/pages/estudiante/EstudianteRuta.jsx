import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMateriasEstudiante, getRutaMateria } from '../../api/estudianteService';

export default function EstudianteRuta() {
  const [materias, setMaterias] = useState([]);
  const [materiaSel, setMateriaSel] = useState(null);
  const [ruta, setRuta] = useState(null);

  useEffect(() => {
    getMateriasEstudiante().then((r) => {
      setMaterias(r.materias || []);
      if (r.materias?.length) {
        const matInicial = r.materias.find((m) => m.nombre.startsWith('Mat')) || r.materias[0];
        seleccionarMateria(matInicial.id_materia);
      }
    });
  }, []);

  async function seleccionarMateria(idMateria) {
    setMateriaSel(idMateria);
    const r = await getRutaMateria(idMateria);
    setRuta(r);
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <div className="section-eyebrow">Campus Estudiantil · Currículo</div>
          <h3 className="fw-bold mb-1">Mis Materias y Ruta de Aprendizaje</h3>
          <p className="mb-0 text-muted small">
            Lee primero el tema en Biblioteca, aprueba cada subtema con &gt;= 80% (nota 4.00) y supera la evaluación final.
          </p>
        </div>
      </div>

      <div className="row g-3">
        {materias.map((m) => {
          const pct = m.total_temas > 0 ? Math.round((m.temas_aprobados / m.total_temas) * 100) : 0;
          const activa = materiaSel === m.id_materia;
          return (
            <div className="col-sm-6 col-lg-3" key={m.id_materia}>
              <button
                type="button"
                className={`card stat-card hoverable p-3 w-100 text-start ${activa ? 'border-primary border-2' : ''}`}
                onClick={() => seleccionarMateria(m.id_materia)}
              >
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className={`kpi-icon ${activa ? 'badge-brand' : 'kpi-icon-brand'}`} style={{ width: 40, height: 40, fontSize: '1.1rem' }}>
                    <i className={`bi ${m.icono}`}></i>
                  </span>
                  <span className="badge badge-brand rounded-pill tabular-nums">
                    {m.promedio_materia ? Number(m.promedio_materia).toFixed(2) : '0.00'}
                  </span>
                </div>
                <div className="fw-bold">{m.nombre}</div>
                <div className="progress my-2" style={{ height: 5 }}>
                  <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <small className="text-muted">{m.temas_aprobados}/{m.total_temas} temas aprobados</small>
              </button>
            </div>
          );
        })}
      </div>

      {ruta && (
        <div className="vstack gap-3">
          {ruta.temas.length === 0 ? (
            <div className="alert alert-light border">Aún no hay temas publicados para {ruta.materia?.nombre} en este curso.</div>
          ) : (
            ruta.temas.map((t) => (
              <div key={t.id_tema} className={`card stat-card p-4 ${!t.desbloqueado ? 'opacity-75' : ''}`}>
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <span className="badge badge-brand-soft mb-1">Tema {t.orden}</span>
                    <h5 className="fw-bold mb-1">{t.nombre_tema}</h5>
                    <p className="text-muted small mb-0">{t.descripcion}</p>
                  </div>
                  <div className="d-flex gap-2 align-items-center">
                    {t.evaluacion_aprobada && (
                      <span className="badge bg-success py-2 px-3 rounded-pill">
                        <i className="bi bi-trophy-fill me-1"></i>Tema Aprobado ({Number(t.nota_tema).toFixed(2)})
                      </span>
                    )}
                    {!t.desbloqueado && (
                      <span className="badge badge-neutral py-2 px-3 rounded-pill">
                        <i className="bi bi-lock-fill me-1"></i>Bloqueado
                      </span>
                    )}
                    {t.desbloqueado && !t.tema_visto_biblioteca && (
                      <Link to={`/estudiante/biblioteca?tema=${t.id_tema}`} className="btn btn-primary btn-sm">
                        <i className="bi bi-book me-1"></i> Leer en Biblioteca para Desbloquear
                      </Link>
                    )}
                    {t.tema_visto_biblioteca && (
                      <span className="badge badge-brand-soft py-2 px-3 rounded-pill">
                        <i className="bi bi-check-circle-fill me-1"></i>Visto en Biblioteca
                      </span>
                    )}
                  </div>
                </div>

                {/* Indicador de 3 etapas del tema */}
                <div className="d-flex flex-wrap gap-2 pb-3 border-bottom small">
                  <span className={`badge ${t.tema_visto_biblioteca ? 'bg-success-subtle text-success' : 'badge-neutral'}`}>
                    1. Biblioteca {t.tema_visto_biblioteca ? '✓' : ''}
                  </span>
                  <span className={`badge ${t.subtemas_completados ? 'bg-success-subtle text-success' : 'badge-neutral'}`}>
                    2. Subtemas (80%) {t.subtemas_completados ? '✓' : ''}
                  </span>
                  <span className={`badge ${t.evaluacion_aprobada ? 'bg-success-subtle text-success' : 'badge-neutral'}`}>
                    3. Eval. Final (80%) {t.evaluacion_aprobada ? '✓' : ''}
                  </span>
                </div>

                {t.desbloqueado && t.tema_visto_biblioteca && (
                  <div className="mt-3 vstack gap-2">
                    {t.subtemas.map((s) => (
                      <div key={s.id_subtema} className="border rounded-3 p-3 bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                          <div className="fw-semibold">
                            Subtema {s.orden}: {s.nombre_subtema}
                            {s.aprobado && <i className="bi bi-patch-check-fill text-success ms-2"></i>}
                          </div>
                          <div className="small text-muted">{s.descripcion}</div>
                          <div className="small text-muted mt-1 tabular-nums">
                            Mejor: <strong>{s.mejor_porcentaje}%</strong> · Nota: <strong>{Number(s.nota_subtema).toFixed(2)}</strong> ·{' '}
                            Intentos: <strong>{s.num_intento}</strong> · Recompensa: +{s.perlas_recompensa} <i className="bi bi-gem text-primary"></i>
                          </div>
                        </div>
                        {s.desbloqueado ? (
                          <Link
                            to={`/estudiante/evaluacion/subtema/${s.id_subtema}`}
                            className={`btn btn-sm px-3 ${s.aprobado ? 'btn-outline-success' : 'btn-primary'}`}
                          >
                            {s.aprobado ? 'Repasar' : 'Presentar Nivel'}
                          </Link>
                        ) : (
                          <span className="badge badge-neutral"><i className="bi bi-lock me-1"></i>Bloqueado</span>
                        )}
                      </div>
                    ))}

                    <div
                      className="border rounded-3 p-3 d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2"
                      style={{ backgroundColor: '#F2ECF9', borderColor: '#DFD2F2' }}
                    >
                      <div>
                        <strong className="text-primary">
                          <i className="bi bi-award-fill me-1"></i>Evaluación Final del Tema (10 Preguntas ABCD — Mínimo 80%)
                        </strong>
                        <div className="small text-muted">
                          {t.subtemas_completados
                            ? `Disponible · Recompensa al aprobar: +${t.perlas_evaluacion} Perlas`
                            : 'Aprueba todos los subtemas con >= 80% para habilitarla.'}
                        </div>
                      </div>
                      {t.subtemas_completados ? (
                        <Link to={`/estudiante/evaluacion/tema/${t.id_tema}`} className="btn btn-primary btn-sm px-3">
                          {t.evaluacion_aprobada ? 'Volver a Presentar' : 'Presentar Evaluación Final'}
                        </Link>
                      ) : (
                        <span className="badge badge-neutral">Bloqueada</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

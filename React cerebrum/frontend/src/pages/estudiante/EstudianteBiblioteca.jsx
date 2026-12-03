import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getBibliotecaEstudiante, getMateriasEstudiante, marcarTemaVisto } from '../../api/estudianteService';
import { useAuth } from '../../context/useAuth';

export default function EstudianteBiblioteca() {
  const { recargarPerfil } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const temaFiltro = searchParams.get('tema') || '';
  const materiaFiltro = searchParams.get('materia') || '';

  const [entradas, setEntradas] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [curso, setCurso] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getMateriasEstudiante().then((r) => setMaterias(r.materias || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (temaFiltro) params.id_tema = temaFiltro;
    if (materiaFiltro) params.id_materia = materiaFiltro;
    getBibliotecaEstudiante(params).then((r) => {
      setEntradas(r.entradas || []);
      setCurso(r.matricula?.curso_nombre || '');
    });
  }, [temaFiltro, materiaFiltro]);

  async function marcarVisto(idTema) {
    const res = await marcarTemaVisto(idTema);
    setMsg(res.mensaje + (res.perlas_ganadas ? ` (+${res.perlas_ganadas} Perlas)` : ''));
    await recargarPerfil();
    const params = {};
    if (temaFiltro) params.id_tema = temaFiltro;
    if (materiaFiltro) params.id_materia = materiaFiltro;
    const r = await getBibliotecaEstudiante(params);
    setEntradas(r.entradas || []);
    setCurso(r.matricula?.curso_nombre || '');
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Campus Estudiantil · Lectura Obligatoria</div>
          <h3 className="fw-bold mb-1">Biblioteca de Estudio — {curso}</h3>
          <p className="mb-0 text-muted small">
            Lee la guía maestra de cada tema y márcalo como visto para desbloquear el acceso a subtemas y evaluaciones.
          </p>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <select
            className="form-select form-select-sm"
            value={materiaFiltro}
            onChange={(e) => {
              const next = {};
              if (e.target.value) next.materia = e.target.value;
              setSearchParams(next);
            }}
          >
            <option value="">Todas las materias</option>
            {materias.map((m) => (
              <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>
            ))}
          </select>
          {(temaFiltro || materiaFiltro) && (
            <button className="btn btn-outline-primary btn-sm text-nowrap" onClick={() => setSearchParams({})}>
              Limpiar filtro
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div className="alert alert-success border rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0">
          <span><i className="bi bi-check-circle-fill me-2"></i>{msg}</span>
          <Link to="/estudiante/ruta" className="btn btn-primary btn-sm">
            Ir a Mis Materias
          </Link>
        </div>
      )}

      {entradas.length === 0 ? (
        <div className="alert alert-light border text-muted">
          No hay guías publicadas para este filtro todavía.
        </div>
      ) : (
        <div className="vstack gap-3">
          {entradas.map((b) => (
            <div key={b.id_biblioteca} className="card stat-card hoverable p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-2">
                <div>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="badge badge-brand-soft rounded-pill">{b.materia_nombre}</span>
                    <span className="badge badge-neutral rounded-pill text-capitalize">{b.tipo_recurso}</span>
                  </div>
                  <h5 className="fw-bold mb-1">{b.titulo}</h5>
                  <small className="text-muted">
                    Tema: {b.nombre_tema} {b.nombre_subtema ? `· Subtema: ${b.nombre_subtema}` : '· Guía Principal del Tema'}
                  </small>
                </div>
                {!b.id_subtema && (
                  Number(b.tema_visto_biblioteca) === 1 ? (
                    <span className="badge bg-success py-2 px-3 rounded-pill"><i className="bi bi-check2-all me-1"></i>Tema Visto</span>
                  ) : Number(b.tema_desbloqueado) === 1 ? (
                    <button className="btn btn-primary btn-sm px-3" onClick={() => marcarVisto(b.id_tema)}>
                      <i className="bi bi-check2-circle me-1"></i>Marcar Tema como Visto
                    </button>
                  ) : (
                    <span className="badge badge-neutral py-2 px-3 rounded-pill"><i className="bi bi-lock-fill me-1"></i>Tema Bloqueado</span>
                  )
                )}
              </div>
              <p className="mb-0 mt-2 lh-lg" style={{ maxWidth: '75ch' }}>{b.contenido_texto}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

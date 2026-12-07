import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getBibliotecaEstudiante, getMateriasEstudiante, marcarTemaVisto } from '../../api/estudianteService';
import { useAuth } from '../../context/useAuth';

const LIMITE_RESUMEN = 320;

function iconoTipo(tipo = '') {
  const t = String(tipo).toLowerCase();
  if (t.includes('video')) return 'bi-play-circle';
  if (t.includes('pdf')) return 'bi-file-earmark-pdf';
  if (t.includes('enlace') || t.includes('link') || t.includes('web')) return 'bi-link-45deg';
  if (t.includes('imagen')) return 'bi-image';
  return 'bi-journal-text';
}

// Agrupa las entradas de la biblioteca por tema (guía principal + subtemas).
function agruparPorTema(entradas) {
  const mapa = new Map();
  entradas.forEach((b) => {
    if (!mapa.has(b.id_tema)) {
      mapa.set(b.id_tema, {
        id_tema: b.id_tema,
        nombre_tema: b.nombre_tema,
        materia_nombre: b.materia_nombre,
        visto: false,
        desbloqueado: false,
        principales: [],
        subtemas: [],
      });
    }
    const g = mapa.get(b.id_tema);
    if (Number(b.tema_visto_biblioteca) === 1) g.visto = true;
    if (Number(b.tema_desbloqueado) === 1) g.desbloqueado = true;
    if (b.id_subtema) g.subtemas.push(b);
    else g.principales.push(b);
  });
  return Array.from(mapa.values());
}

function ContenidoGuia({ texto }) {
  const [abierto, setAbierto] = useState(false);
  const contenido = texto || '';
  const largo = contenido.length > LIMITE_RESUMEN;
  const visible = largo && !abierto ? `${contenido.slice(0, LIMITE_RESUMEN).trimEnd()}…` : contenido;

  if (!contenido) {
    return <p className="mb-0 mt-2 text-muted small">Esta guía no tiene contenido de texto.</p>;
  }

  return (
    <div className="mt-2">
      <p className="mb-1 lh-lg" style={{ maxWidth: '75ch', whiteSpace: 'pre-line' }}>{visible}</p>
      {largo && (
        <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setAbierto(!abierto)}>
          {abierto ? 'Mostrar menos' : 'Leer guía completa'}
        </button>
      )}
    </div>
  );
}

function EntradaGuia({ b, destacada }) {
  const url = b.url_recurso || b.url || b.enlace;
  const urlSegura = typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null;

  return (
    <div className={destacada ? '' : 'border-top pt-3'}>
      <div className="d-flex flex-wrap gap-2 mb-1">
        <span className="badge badge-neutral rounded-pill text-capitalize">
          <i className={`bi ${iconoTipo(b.tipo_recurso)} me-1`}></i>{b.tipo_recurso || 'guía'}
        </span>
        {b.nombre_subtema && <span className="badge badge-brand-soft rounded-pill">Subtema: {b.nombre_subtema}</span>}
      </div>
      <h6 className="fw-bold mb-0">{b.titulo}</h6>
      <ContenidoGuia texto={b.contenido_texto} />
      {urlSegura && (
        <a href={urlSegura} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm mt-2">
          <i className="bi bi-box-arrow-up-right me-1"></i>Abrir recurso
        </a>
      )}
    </div>
  );
}

function TarjetaTema({ g, marcando, onMarcar, abrirSubtemas }) {
  const [verSub, setVerSub] = useState(abrirSubtemas);

  return (
    <div className="card stat-card hoverable p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
        <div>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge badge-brand-soft rounded-pill">{g.materia_nombre}</span>
          </div>
          <h5 className="fw-bold mb-0">{g.nombre_tema}</h5>
          <small className="text-muted">
            {g.principales.length} {g.principales.length === 1 ? 'guía principal' : 'guías principales'}
            {g.subtemas.length > 0 && ` · ${g.subtemas.length} de subtemas`}
          </small>
        </div>

        {g.principales.length > 0 && (
          g.visto ? (
            <span className="badge bg-success py-2 px-3 rounded-pill"><i className="bi bi-check2-all me-1"></i>Tema Visto</span>
          ) : g.desbloqueado ? (
            <button
              className="btn btn-primary btn-sm px-3"
              disabled={marcando === g.id_tema}
              onClick={() => onMarcar(g.id_tema)}
            >
              <i className="bi bi-check2-circle me-1"></i>
              {marcando === g.id_tema ? 'Guardando...' : 'Marcar Tema como Visto'}
            </button>
          ) : (
            <span className="badge badge-neutral py-2 px-3 rounded-pill"><i className="bi bi-lock-fill me-1"></i>Tema Bloqueado</span>
          )
        )}
      </div>

      <div className="vstack gap-3">
        {g.principales.map((b) => (
          <EntradaGuia key={b.id_biblioteca} b={b} destacada />
        ))}
      </div>

      {g.subtemas.length > 0 && (
        <div className="mt-3">
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setVerSub(!verSub)}>
            <i className={`bi ${verSub ? 'bi-chevron-up' : 'bi-chevron-down'} me-1`}></i>
            {verSub ? 'Ocultar guías de subtemas' : `Ver guías de subtemas (${g.subtemas.length})`}
          </button>
          {verSub && (
            <div className="vstack gap-3 mt-3">
              {g.subtemas.map((b) => (
                <EntradaGuia key={b.id_biblioteca} b={b} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function EstudianteBiblioteca() {
  const { recargarPerfil } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const temaFiltro = searchParams.get('tema') || '';
  const materiaFiltro = searchParams.get('materia') || '';

  const [entradas, setEntradas] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [curso, setCurso] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [cargando, setCargando] = useState(true);
  const [marcando, setMarcando] = useState(null);
  const [version, setVersion] = useState(0);

  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  useEffect(() => {
    getMateriasEstudiante().then((r) => setMaterias(r.materias || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = {};
    if (temaFiltro) params.id_tema = temaFiltro;
    if (materiaFiltro) params.id_materia = materiaFiltro;
    getBibliotecaEstudiante(params)
      .then((r) => {
        setEntradas(r.entradas || []);
        setCurso(r.matricula?.curso_nombre || '');
        setErr('');
      })
      .catch(() => setErr('No se pudo cargar la biblioteca. Intenta de nuevo en un momento.'))
      .finally(() => setCargando(false));
  }, [temaFiltro, materiaFiltro, version]);

  async function marcarVisto(idTema) {
    setMsg('');
    setErr('');
    setMarcando(idTema);
    try {
      const res = await marcarTemaVisto(idTema);
      setMsg(res.mensaje + (res.perlas_ganadas ? ` (+${res.perlas_ganadas} Perlas)` : ''));
      await recargarPerfil();
      setVersion((v) => v + 1);
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo marcar el tema como visto.');
    } finally {
      setMarcando(null);
    }
  }

  const q = busqueda.trim().toLowerCase();

  const tiposDisponibles = useMemo(
    () => Array.from(new Set(entradas.map((b) => b.tipo_recurso).filter(Boolean))),
    [entradas]
  );

  const gruposTodos = useMemo(() => agruparPorTema(entradas), [entradas]);

  const gruposVisibles = useMemo(() => {
    const filtradas = entradas.filter((b) => {
      if (filtroTipo && b.tipo_recurso !== filtroTipo) return false;
      if (!q) return true;
      return `${b.titulo} ${b.contenido_texto || ''} ${b.nombre_tema || ''} ${b.nombre_subtema || ''} ${b.materia_nombre || ''}`
        .toLowerCase()
        .includes(q);
    });
    return agruparPorTema(filtradas).filter((g) => {
      if (filtroEstado === 'vistos') return g.visto;
      if (filtroEstado === 'pendientes') return !g.visto;
      return true;
    });
  }, [entradas, filtroTipo, filtroEstado, q]);

  const temasConGuia = gruposTodos.filter((g) => g.principales.length > 0);
  const temasVistos = temasConGuia.filter((g) => g.visto).length;
  const pct = temasConGuia.length ? Math.round((temasVistos / temasConGuia.length) * 100) : 0;

  const hayFiltros = temaFiltro || materiaFiltro || busqueda || filtroTipo || filtroEstado !== 'todos';

  function limpiarFiltros() {
    setSearchParams({});
    setBusqueda('');
    setFiltroTipo('');
    setFiltroEstado('todos');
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
      </div>

      {temasConGuia.length > 0 && (
        <div className="card stat-card p-3">
          <div className="d-flex justify-content-between align-items-center small mb-2">
            <span className="fw-semibold">Tu avance de lectura</span>
            <span className="text-muted">{temasVistos} de {temasConGuia.length} temas vistos · {pct}%</span>
          </div>
          <div className="progress" style={{ height: 8 }}>
            <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 align-items-center">
        <div className="input-group input-group-sm" style={{ maxWidth: 280 }}>
          <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
          <input
            className="form-control"
            placeholder="Buscar en guías, temas o subtemas..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="form-select form-select-sm w-auto"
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
        {tiposDisponibles.length > 1 && (
          <select
            className="form-select form-select-sm w-auto text-capitalize"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="">Todos los tipos</option>
            {tiposDisponibles.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        )}
        <select
          className="form-select form-select-sm w-auto"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="todos">Todos los temas</option>
          <option value="pendientes">Pendientes por ver</option>
          <option value="vistos">Ya vistos</option>
        </select>
        {hayFiltros && (
          <button className="btn btn-outline-primary btn-sm text-nowrap" onClick={limpiarFiltros}>
            Limpiar filtros
          </button>
        )}
      </div>

      {msg && (
        <div className="alert alert-success border rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0">
          <span><i className="bi bi-check-circle-fill me-2"></i>{msg}</span>
          <Link to="/estudiante/ruta" className="btn btn-primary btn-sm">
            Ir a Mis Materias
          </Link>
        </div>
      )}
      {err && (
        <div className="alert alert-danger py-2 small mb-0">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>{err}
        </div>
      )}

      {cargando ? (
        <div className="text-center text-muted py-5">Cargando biblioteca...</div>
      ) : gruposVisibles.length === 0 ? (
        <div className="alert alert-light border text-muted">
          {hayFiltros
            ? 'Ninguna guía coincide con los filtros. Prueba con otra búsqueda o limpia los filtros.'
            : 'No hay guías publicadas para tu curso todavía.'}
        </div>
      ) : (
        <div className="vstack gap-3">
          {gruposVisibles.map((g) => (
            <TarjetaTema
              key={`${g.id_tema}-${q ? 'buscando' : 'normal'}`}
              g={g}
              marcando={marcando}
              onMarcar={marcarVisto}
              abrirSubtemas={Boolean(q) || Boolean(temaFiltro)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

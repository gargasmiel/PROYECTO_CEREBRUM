import { useEffect, useState, useCallback } from 'react';
import {
  getContenidoCatalogos, getCurriculo, crearTema, crearSubtema,
  getMateriasContenido, crearMateriaContenido, estadoMateriaContenido,
  getBibliotecaAdmin, crearBiblioteca, desactivarBiblioteca,
  getPreguntas, crearPregunta, desactivarPregunta,
  getDiagnosticas, crearDiagnostica, desactivarDiagnostica,
} from '../api/contenidoService';

export default function GestorContenidos() {
  const [tab, setTab] = useState('curriculo');
  const [cursos, setCursos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [todasMaterias, setTodasMaterias] = useState([]);
  const [asignaciones, setAsignaciones] = useState([]);
  const [filtroCurso, setFiltroCurso] = useState('5');
  const [filtroMateria, setFiltroMateria] = useState('');

  const [temas, setTemas] = useState([]);
  const [subtemas, setSubtemas] = useState([]);
  const [biblioteca, setBiblioteca] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [diagnosticas, setDiagnosticas] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Formularios
  const [fMat, setFMat] = useState({ nombre: '', descripcion: '', icono: 'bi-book' });
  const [fTema, setFTema] = useState({ id_curso: '5', id_materia: '4', nombre_tema: '', descripcion: '', perlas_evaluacion: 25 });
  const [fSub, setFSub] = useState({ id_tema: '', nombre_subtema: '', descripcion: '', perlas_recompensa: 10 });
  const [fBib, setFBib] = useState({ id_tema: '', id_subtema: '', titulo: '', contenido_texto: '', tipo_recurso: 'lectura', url_recurso: '' });
  const [fPreg, setFPreg] = useState({
    id_tema: '', id_subtema: '', uso: 'subtema', bloque_pool: 1,
    enunciado: '', opcion_a: '', opcion_b: '', opcion_c: '', opcion_d: '', respuesta_correcta: 'A', explicacion: '',
  });
  const [fDiag, setFDiag] = useState({
    id_curso: '5', id_materia: '4', enunciado: '', opcion_a: '', opcion_b: '', opcion_c: '', opcion_d: '', respuesta_correcta: 'A',
  });

  const cargarTodo = useCallback(async () => {
    try {
      setErr('');
      const params = {};
      if (filtroCurso) params.id_curso = filtroCurso;
      if (filtroMateria) params.id_materia = filtroMateria;

      const [cat, matsRes, cur, bib, preg, diag] = await Promise.all([
        getContenidoCatalogos(),
        getMateriasContenido(),
        getCurriculo(params),
        getBibliotecaAdmin(params),
        getPreguntas({}),
        getDiagnosticas(filtroCurso ? { id_curso: filtroCurso } : {}),
      ]);
      setCursos(cat.cursos || []);
      setMaterias(cat.materias || []);
      setTodasMaterias(matsRes.materias || []);
      setAsignaciones(cat.asignaciones || []);
      setTemas(cur.temas || []);
      setSubtemas(cur.subtemas || []);
      setBiblioteca(bib.entradas || []);
      setPreguntas(preg.preguntas || []);
      setDiagnosticas(diag.preguntas || []);
    } catch (e) {
      setErr(e?.response?.data?.mensaje || 'Error al cargar contenidos.');
    }
  }, [filtroCurso, filtroMateria]);

  useEffect(() => {
    const params = {};
    if (filtroCurso) params.id_curso = filtroCurso;
    if (filtroMateria) params.id_materia = filtroMateria;
    Promise.all([
      getContenidoCatalogos(),
      getMateriasContenido(),
      getCurriculo(params),
      getBibliotecaAdmin(params),
      getPreguntas({}),
      getDiagnosticas(filtroCurso ? { id_curso: filtroCurso } : {}),
    ]).then(([cat, matsRes, cur, bib, preg, diag]) => {
      setErr('');
      setCursos(cat.cursos || []);
      setMaterias(cat.materias || []);
      setTodasMaterias(matsRes.materias || []);
      setAsignaciones(cat.asignaciones || []);
      setTemas(cur.temas || []);
      setSubtemas(cur.subtemas || []);
      setBiblioteca(bib.entradas || []);
      setPreguntas(preg.preguntas || []);
      setDiagnosticas(diag.preguntas || []);
    }).catch((e) => setErr(e?.response?.data?.mensaje || 'Error al cargar contenidos.'));
  }, [filtroCurso, filtroMateria]);

  async function submitMateria(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearMateriaContenido(fMat);
      setFMat({ nombre: '', descripcion: '', icono: 'bi-book' });
      setMsg('Materia registrada.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al crear materia.'); }
  }

  async function submitTema(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearTema(fTema);
      setFTema({ ...fTema, nombre_tema: '', descripcion: '' });
      setMsg('Tema creado correctamente.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al crear tema.'); }
  }

  async function submitSubtema(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearSubtema(fSub);
      setFSub({ ...fSub, nombre_subtema: '', descripcion: '' });
      setMsg('Subtema creado correctamente.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al crear subtema.'); }
  }

  async function submitBib(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearBiblioteca(fBib);
      setFBib({ ...fBib, titulo: '', contenido_texto: '', url_recurso: '' });
      setMsg('Contenido publicado en la Biblioteca.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al guardar en Biblioteca.'); }
  }

  async function submitPreg(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearPregunta(fPreg);
      setFPreg({ ...fPreg, enunciado: '', opcion_a: '', opcion_b: '', opcion_c: '', opcion_d: '', explicacion: '' });
      setMsg('Pregunta ABCD registrada.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al guardar pregunta.'); }
  }

  async function submitDiag(e) {
    e.preventDefault();
    try {
      setMsg(''); setErr('');
      await crearDiagnostica(fDiag);
      setFDiag({ ...fDiag, enunciado: '', opcion_a: '', opcion_b: '', opcion_c: '', opcion_d: '' });
      setMsg('Pregunta diagnóstica ABCD guardada.');
      cargarTodo();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al guardar pregunta diagnóstica.'); }
  }

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Gestión Curricular</div>
          <h3 className="fw-bold mb-1">Temas, Subtemas, Biblioteca y Banco ABCD</h3>
          <p className="mb-0 text-muted small">
            Administra materias, temas por curso (1°–11°), subtemas evaluables, guías de Biblioteca y preguntas ABCD.
          </p>
        </div>
        <div className="d-flex gap-2">
          <select className="form-select form-select-sm" value={filtroCurso} onChange={(e) => setFiltroCurso(e.target.value)}>
            <option value="">Todos los cursos</option>
            {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
          </select>
          <select className="form-select form-select-sm" value={filtroMateria} onChange={(e) => setFiltroMateria(e.target.value)}>
            <option value="">Todas las materias</option>
            {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
          </select>
        </div>
      </div>

      {asignaciones.length > 0 && (
        <div className="alert alert-info py-2 small">
          <strong>Tus asignaciones docentes:</strong>{' '}
          {asignaciones.map((a) => `${a.materia_nombre} (${a.curso_nombre})`).join(' · ')}
        </div>
      )}

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {err && <div className="alert alert-danger py-2">{err}</div>}

      <ul className="nav nav-pills gap-2">
        {[
          ['materias', '0. Materias'],
          ['curriculo', '1. Temas y Subtemas'],
          ['biblioteca', '2. Biblioteca de Estudio'],
          ['preguntas', '3. Banco de Preguntas ABCD'],
          ['diagnostico', '4. Encuesta Diagnóstica (15 ABCD)'],
        ].map(([k, label]) => (
          <li className="nav-item" key={k}>
            <button className={`nav-link ${tab === k ? 'active fw-semibold' : ''}`} onClick={() => setTab(k)}>
              {label}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'materias' && (
        <div className="row g-3">
          <div className="col-lg-4">
            <div className="card stat-card p-3">
              <h6>Agregar Materia</h6>
              <p className="text-muted small">Agrega nuevas asignaturas al catálogo curricular (ej. Inglés, Informática).</p>
              <form onSubmit={submitMateria} className="vstack gap-2">
                <input className="form-control form-control-sm" placeholder="Nombre de la materia" value={fMat.nombre} onChange={(e) => setFMat({ ...fMat, nombre: e.target.value })} required />
                <textarea className="form-control form-control-sm" rows="2" placeholder="Descripción curricular" value={fMat.descripcion} onChange={(e) => setFMat({ ...fMat, descripcion: e.target.value })} />
                <div className="d-flex align-items-center gap-2">
                  <label className="small text-muted">Ícono:</label>
                  <select className="form-select form-select-sm" value={fMat.icono} onChange={(e) => setFMat({ ...fMat, icono: e.target.value })}>
                    <option value="bi-book">Libro (bi-book)</option>
                    <option value="bi-translate">Idiomas (bi-translate)</option>
                    <option value="bi-laptop">Tecnología (bi-laptop)</option>
                    <option value="bi-calculator">Cálculo (bi-calculator)</option>
                    <option value="bi-globe-americas">Sociales (bi-globe)</option>
                    <option value="bi-palette">Artes (bi-palette)</option>
                  </select>
                </div>
                <button className="btn btn-primary btn-sm">Crear Materia</button>
              </form>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="card stat-card p-3">
              <h6>Materias Disponibles ({todasMaterias.length})</h6>
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead><tr><th>Materia</th><th>Descripción</th><th>Estado</th><th></th></tr></thead>
                  <tbody>
                    {todasMaterias.map((m) => (
                      <tr key={m.id_materia}>
                        <td className="fw-semibold">
                          <i className={`bi ${m.icono || 'bi-book'} text-primary me-2`}></i>
                          {m.nombre}
                        </td>
                        <td className="small text-muted">{m.descripcion}</td>
                        <td><span className={`badge ${m.activo ? 'bg-success' : 'bg-secondary'}`}>{m.activo ? 'Activa' : 'Oculta'}</span></td>
                        <td>
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => estadoMateriaContenido(m.id_materia, m.activo ? 0 : 1).then(cargarTodo)}>
                            {m.activo ? 'Ocultar' : 'Activar'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'curriculo' && (
        <div className="row g-3">
          <div className="col-lg-4">
            <div className="card stat-card p-3 mb-3">
              <h6>Nuevo Tema</h6>
              <form onSubmit={submitTema} className="vstack gap-2">
                <select className="form-select form-select-sm" value={fTema.id_curso} onChange={(e) => setFTema({ ...fTema, id_curso: e.target.value })}>
                  {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                </select>
                <select className="form-select form-select-sm" value={fTema.id_materia} onChange={(e) => setFTema({ ...fTema, id_materia: e.target.value })}>
                  {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
                </select>
                <input className="form-control form-control-sm" placeholder="Nombre del tema" value={fTema.nombre_tema} onChange={(e) => setFTema({ ...fTema, nombre_tema: e.target.value })} required />
                <textarea className="form-control form-control-sm" rows="2" placeholder="Descripción" value={fTema.descripcion} onChange={(e) => setFTema({ ...fTema, descripcion: e.target.value })} required />
                <button className="btn btn-primary btn-sm">Crear Tema</button>
              </form>
            </div>

            <div className="card stat-card p-3">
              <h6>Nuevo Subtema (Nivel Evaluable)</h6>
              <form onSubmit={submitSubtema} className="vstack gap-2">
                <select className="form-select form-select-sm" value={fSub.id_tema} onChange={(e) => setFSub({ ...fSub, id_tema: e.target.value })} required>
                  <option value="">Selecciona un tema...</option>
                  {temas.map((t) => <option key={t.id_tema} value={t.id_tema}>{t.curso_nombre} · {t.materia_nombre} · {t.nombre_tema}</option>)}
                </select>
                <input className="form-control form-control-sm" placeholder="Nombre del subtema" value={fSub.nombre_subtema} onChange={(e) => setFSub({ ...fSub, nombre_subtema: e.target.value })} required />
                <textarea className="form-control form-control-sm" rows="2" placeholder="Descripción" value={fSub.descripcion} onChange={(e) => setFSub({ ...fSub, descripcion: e.target.value })} required />
                <input type="number" min="1" className="form-control form-control-sm" placeholder="Perlas al aprobar (10)" value={fSub.perlas_recompensa} onChange={(e) => setFSub({ ...fSub, perlas_recompensa: Number(e.target.value) })} />
                <button className="btn btn-outline-primary btn-sm">Crear Subtema</button>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card stat-card p-3">
              <h6 className="mb-3">Estructura Curricular Activa ({temas.length} temas)</h6>
              {temas.map((t) => (
                <div key={t.id_tema} className="border rounded p-3 mb-3 bg-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <strong>#{t.orden} {t.nombre_tema}</strong>
                    <span className="badge bg-primary-subtle text-primary">{t.curso_nombre} · {t.materia_nombre}</span>
                  </div>
                  <p className="small text-muted mb-2">{t.descripcion}</p>
                  <div className="d-flex flex-wrap gap-2 ms-2">
                    {subtemas.filter((s) => s.id_tema === t.id_tema).map((s) => (
                      <span key={s.id_subtema} className="badge bg-light text-dark border p-2">
                        Subtema {s.orden}: {s.nombre_subtema} ({s.total_preguntas} preg ABCD · +{s.perlas_recompensa} <i className="bi bi-gem text-info"></i>)
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'biblioteca' && (
        <div className="row g-3">
          <div className="col-lg-4">
            <div className="card stat-card p-3">
              <h6>Publicar Contenido en Biblioteca</h6>
              <form onSubmit={submitBib} className="vstack gap-2">
                <select className="form-select form-select-sm" value={fBib.id_tema} onChange={(e) => setFBib({ ...fBib, id_tema: e.target.value, id_subtema: '' })} required>
                  <option value="">Selecciona Tema...</option>
                  {temas.map((t) => <option key={t.id_tema} value={t.id_tema}>{t.curso_nombre} · {t.materia_nombre} · {t.nombre_tema}</option>)}
                </select>
                <select className="form-select form-select-sm" value={fBib.id_subtema} onChange={(e) => setFBib({ ...fBib, id_subtema: e.target.value })}>
                  <option value="">Guía General del Tema (Obligatoria)</option>
                  {subtemas.filter((s) => String(s.id_tema) === String(fBib.id_tema)).map((s) => (
                    <option key={s.id_subtema} value={s.id_subtema}>Subtema: {s.nombre_subtema}</option>
                  ))}
                </select>
                <input className="form-control form-control-sm" placeholder="Título del material" value={fBib.titulo} onChange={(e) => setFBib({ ...fBib, titulo: e.target.value })} required />
                <select className="form-select form-select-sm" value={fBib.tipo_recurso} onChange={(e) => setFBib({ ...fBib, tipo_recurso: e.target.value })}>
                  <option value="lectura">Lectura</option>
                  <option value="guia">Guía Práctica</option>
                  <option value="video">Video</option>
                  <option value="pdf">PDF</option>
                  <option value="enlace">Enlace</option>
                </select>
                <textarea className="form-control form-control-sm" rows="4" placeholder="Contenido explicativo y ejemplos..." value={fBib.contenido_texto} onChange={(e) => setFBib({ ...fBib, contenido_texto: e.target.value })} required />
                <button className="btn btn-primary btn-sm">Guardar en Biblioteca</button>
              </form>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="card stat-card p-3">
              <h6>Materiales en Biblioteca ({biblioteca.length})</h6>
              <div className="vstack gap-2">
                {biblioteca.map((b) => (
                  <div key={b.id_biblioteca} className="border rounded p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <span className="badge bg-info-subtle text-info-emphasis me-2">{b.tipo_recurso}</span>
                        <strong>{b.titulo}</strong>
                        <div className="small text-muted">{b.curso_nombre} · {b.materia_nombre} · {b.nombre_tema}{b.nombre_subtema ? ` / ${b.nombre_subtema}` : ' (Guía obligatoria del tema)'}</div>
                      </div>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => desactivarBiblioteca(b.id_biblioteca).then(cargarTodo)}>Quitar</button>
                    </div>
                    <p className="small mt-2 mb-0">{b.contenido_texto}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'preguntas' && (
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="card stat-card p-3">
              <h6>Nueva Pregunta ABCD</h6>
              <form onSubmit={submitPreg} className="vstack gap-2">
                <select className="form-select form-select-sm" value={fPreg.uso} onChange={(e) => setFPreg({ ...fPreg, uso: e.target.value })}>
                  <option value="subtema">Pregunta de Subtema (Pool 30)</option>
                  <option value="evaluacion_tema">Pregunta de Evaluación Final de Tema (10)</option>
                </select>
                <select className="form-select form-select-sm" value={fPreg.id_tema} onChange={(e) => setFPreg({ ...fPreg, id_tema: e.target.value, id_subtema: '' })} required>
                  <option value="">Selecciona Tema...</option>
                  {temas.map((t) => <option key={t.id_tema} value={t.id_tema}>{t.curso_nombre} · {t.materia_nombre} · {t.nombre_tema}</option>)}
                </select>
                {fPreg.uso === 'subtema' && (
                  <div className="row g-2">
                    <div className="col-8">
                      <select className="form-select form-select-sm" value={fPreg.id_subtema} onChange={(e) => setFPreg({ ...fPreg, id_subtema: e.target.value })} required>
                        <option value="">Selecciona Subtema...</option>
                        {subtemas.filter((s) => String(s.id_tema) === String(fPreg.id_tema)).map((s) => (
                          <option key={s.id_subtema} value={s.id_subtema}>{s.nombre_subtema}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-4">
                      <select className="form-select form-select-sm" value={fPreg.bloque_pool} onChange={(e) => setFPreg({ ...fPreg, bloque_pool: Number(e.target.value) })}>
                        <option value={1}>Bloque 1</option>
                        <option value={2}>Bloque 2</option>
                        <option value={3}>Bloque 3</option>
                      </select>
                    </div>
                  </div>
                )}
                <textarea className="form-control form-control-sm" rows="2" placeholder="Enunciado de la pregunta" value={fPreg.enunciado} onChange={(e) => setFPreg({ ...fPreg, enunciado: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción A" value={fPreg.opcion_a} onChange={(e) => setFPreg({ ...fPreg, opcion_a: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción B" value={fPreg.opcion_b} onChange={(e) => setFPreg({ ...fPreg, opcion_b: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción C" value={fPreg.opcion_c} onChange={(e) => setFPreg({ ...fPreg, opcion_c: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción D" value={fPreg.opcion_d} onChange={(e) => setFPreg({ ...fPreg, opcion_d: e.target.value })} required />
                <select className="form-select form-select-sm" value={fPreg.respuesta_correcta} onChange={(e) => setFPreg({ ...fPreg, respuesta_correcta: e.target.value })}>
                  <option value="A">Correcta: A</option>
                  <option value="B">Correcta: B</option>
                  <option value="C">Correcta: C</option>
                  <option value="D">Correcta: D</option>
                </select>
                <input className="form-control form-control-sm" placeholder="Explicación pedagógica" value={fPreg.explicacion} onChange={(e) => setFPreg({ ...fPreg, explicacion: e.target.value })} required />
                <button className="btn btn-primary btn-sm">Guardar Pregunta ABCD</button>
              </form>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="card stat-card p-3">
              <h6>Preguntas Registradas ({preguntas.length})</h6>
              <div className="table-responsive" style={{ maxHeight: 460 }}>
                <table className="table table-sm align-middle">
                  <thead>
                    <tr><th>Enunciado</th><th>Uso</th><th>Correcta</th><th></th></tr>
                  </thead>
                  <tbody>
                    {preguntas.slice(0, 50).map((p) => (
                      <tr key={p.id_pregunta}>
                        <td className="small">
                          <div className="fw-semibold">{p.enunciado}</div>
                          <span className="text-muted">{p.nombre_tema} {p.nombre_subtema ? `· ${p.nombre_subtema} (B${p.bloque_pool})` : ''}</span>
                        </td>
                        <td><span className="badge bg-secondary-subtle text-secondary-emphasis">{p.uso}</span></td>
                        <td><span className="badge bg-success">{p.respuesta_correcta}</span></td>
                        <td><button className="btn btn-link text-danger btn-sm p-0" onClick={() => desactivarPregunta(p.id_pregunta).then(cargarTodo)}>Quitar</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'diagnostico' && (
        <div className="row g-3">
          <div className="col-lg-4">
            <div className="card stat-card p-3">
              <h6>Nueva Pregunta Diagnóstica ABCD</h6>
              <form onSubmit={submitDiag} className="vstack gap-2">
                <select className="form-select form-select-sm" value={fDiag.id_curso} onChange={(e) => setFDiag({ ...fDiag, id_curso: e.target.value })}>
                  {cursos.map((c) => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                </select>
                <select className="form-select form-select-sm" value={fDiag.id_materia} onChange={(e) => setFDiag({ ...fDiag, id_materia: e.target.value })}>
                  {materias.map((m) => <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>)}
                </select>
                <textarea className="form-control form-control-sm" rows="2" placeholder="Enunciado" value={fDiag.enunciado} onChange={(e) => setFDiag({ ...fDiag, enunciado: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción A" value={fDiag.opcion_a} onChange={(e) => setFDiag({ ...fDiag, opcion_a: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción B" value={fDiag.opcion_b} onChange={(e) => setFDiag({ ...fDiag, opcion_b: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción C" value={fDiag.opcion_c} onChange={(e) => setFDiag({ ...fDiag, opcion_c: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Opción D" value={fDiag.opcion_d} onChange={(e) => setFDiag({ ...fDiag, opcion_d: e.target.value })} required />
                <select className="form-select form-select-sm" value={fDiag.respuesta_correcta} onChange={(e) => setFDiag({ ...fDiag, respuesta_correcta: e.target.value })}>
                  <option value="A">Correcta: A</option>
                  <option value="B">Correcta: B</option>
                  <option value="C">Correcta: C</option>
                  <option value="D">Correcta: D</option>
                </select>
                <button className="btn btn-primary btn-sm">Guardar Diagnóstica</button>
              </form>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="card stat-card p-3">
              <h6>Banco Diagnóstico ({diagnosticas.length} preguntas ABCD)</h6>
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead><tr><th>Curso</th><th>Materia</th><th>Pregunta</th><th>Resp.</th><th></th></tr></thead>
                  <tbody>
                    {diagnosticas.map((d) => (
                      <tr key={d.id_pregunta}>
                        <td className="small">{d.curso_nombre}</td>
                        <td className="small">{d.materia_nombre}</td>
                        <td className="small">{d.enunciado}</td>
                        <td><span className="badge bg-success">{d.respuesta_correcta}</span></td>
                        <td><button className="btn btn-link text-danger btn-sm p-0" onClick={() => desactivarDiagnostica(d.id_pregunta).then(cargarTodo)}>Quitar</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

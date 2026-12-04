import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEstudianteDashboard } from '../../api/estudianteService';

export default function EstudianteDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { getEstudianteDashboard().then(setData).catch(() => {}); }, []);

  const mat = data?.matricula;
  const st = data?.estadisticas || {};
  const perfil = data?.perfil || {};

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Campus Estudiantil</div>
          <h3 className="fw-bold mb-1">¡Hola, {perfil.primer_nombre || 'Estudiante'}!</h3>
          <p className="mb-0 text-muted small">
            {mat
              ? `Estás cursando ${mat.curso_nombre} (${mat.anio_lectivo}). Avanza leyendo en Biblioteca y superando tus niveles con el 80%.`
              : 'Bienvenido a tu campus estudiantil CEREBRUM.'}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/estudiante/biblioteca" className="btn btn-primary btn-sm">
            <i className="bi bi-book me-1"></i> Ir a Biblioteca
          </Link>
          <Link to="/estudiante/ruta" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-signpost-split me-1"></i> Mis Materias
          </Link>
        </div>
      </div>

      {data?.diagnostico_pendiente && (
        <div
          className="card stat-card p-3 rounded-4 d-flex flex-wrap flex-row justify-content-between align-items-center gap-3"
          style={{ backgroundColor: '#F2ECF9', borderColor: '#DFD2F2' }}
        >
          <div className="d-flex align-items-center gap-3">
            <span className="kpi-icon badge-brand">
              <i className="bi bi-clipboard2-pulse"></i>
            </span>
            <div>
              <div className="fw-bold">Encuesta Diagnóstica Pendiente ({mat?.curso_nombre})</div>
              <small className="text-muted">Completa las 15 preguntas ABCD para registrar tu nivel inicial en este grado.</small>
            </div>
          </div>
          <Link to="/estudiante/diagnostico" className="btn btn-primary btn-sm px-3">
            Realizar Diagnóstico Ahora
          </Link>
        </div>
      )}

      <div className="row g-3">
        {[
          ['Curso Actual', mat?.curso_nombre || 'Sin matrícula', 'bi-mortarboard'],
          ['Nota del Curso', Number(mat?.nota_curso ?? 0).toFixed(2), 'bi-award'],
          ['Perlas Disponibles', perfil.perlas_disponibles ?? 0, 'bi-gem'],
          ['Temas Vistos / Aprob.', `${st.temas_vistos ?? 0} / ${st.temas_aprobados ?? 0}`, 'bi-book-half'],
          ['Subtemas Aprobados', st.subtemas_aprobados ?? 0, 'bi-check2-circle'],
        ].map(([label, val, icon]) => (
          <div className="col-sm-6 col-md-4 col-xl" key={label}>
            <div className="kpi-card h-100">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div className="kpi-label">{label}</div>
                  <div className="kpi-value">{val}</div>
                </div>
                <span className="kpi-icon kpi-icon-brand">
                  <i className={`bi ${icon}`}></i>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card stat-card p-4 h-100">
            <h5 className="fw-bold mb-3">Tu Ruta Paso a Paso</h5>
            <div className="vstack gap-2">
              <Link to="/estudiante/diagnostico" className="btn btn-light border text-start py-2 px-3">
                <i className="bi bi-clipboard2-pulse text-primary me-2"></i>1. Encuesta Diagnóstica (15 ABCD)
              </Link>
              <Link to="/estudiante/biblioteca" className="btn btn-light border text-start py-2 px-3">
                <i className="bi bi-book text-primary me-2"></i>2. Leer Biblioteca (Marcar tema visto)
              </Link>
              <Link to="/estudiante/ruta" className="btn btn-light border text-start py-2 px-3">
                <i className="bi bi-signpost-split text-primary me-2"></i>3. Subtemas y Eval. Final (80%)
              </Link>
              <Link to="/estudiante/notas" className="btn btn-light border text-start py-2 px-3">
                <i className="bi bi-award text-primary me-2"></i>4. Boletín Jerárquico de Notas
              </Link>
              <Link to="/estudiante/tienda" className="btn btn-light border text-start py-2 px-3">
                <i className="bi bi-gem text-primary me-2"></i>5. Tienda de Perlas (Cosméticos)
              </Link>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card stat-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Últimas Calificaciones Registradas</h5>
              <Link to="/estudiante/notas" className="small text-decoration-none fw-semibold">Ver boletín completo</Link>
            </div>
            {(data?.ultimas_notas || []).length === 0 ? (
              <div className="alert alert-light border text-muted small mb-0">
                Aún no registras evaluaciones en este curso. Lee un tema en Biblioteca para desbloquear tu primer subtema.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-modern align-middle">
                  <thead><tr><th>Materia</th><th>Detalle</th><th>Intento</th><th>Porc.</th><th>Nota</th></tr></thead>
                  <tbody>
                    {data.ultimas_notas.map((n) => (
                      <tr key={n.id_evaluacion}>
                        <td className="small fw-semibold">{n.materia_nombre}</td>
                        <td className="small">{n.nombre_subtema || n.nombre_tema || n.tipo}</td>
                        <td><span className="badge badge-neutral">#{n.num_intento || 1}</span></td>
                        <td className="small">{n.porcentaje}%</td>
                        <td className={`fw-bold ${Number(n.nota) >= 4 ? 'text-success' : 'text-danger'}`}>
                          {Number(n.nota ?? 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

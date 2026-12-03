import { useEffect, useState } from 'react';
import { getTiendaEstudiante, comprarCosmetico, equiparCosmetico } from '../../api/estudianteService';
import { useAuth } from '../../context/useAuth';

export default function EstudianteTienda() {
  const { recargarPerfil, actualizarUsuarioLocal } = useAuth();
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const cargar = () => getTiendaEstudiante().then(setData);
  useEffect(() => { cargar(); }, []);

  async function comprar(codigo) {
    setMsg(''); setErr('');
    try {
      const r = await comprarCosmetico(codigo);
      setMsg(r.mensaje);
      if (r.usuario) actualizarUsuarioLocal(r.usuario);
      else await recargarPerfil();
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al comprar.'); }
  }

  async function equipar(codigo) {
    setMsg(''); setErr('');
    try {
      const r = await equiparCosmetico(codigo);
      setMsg(r.mensaje);
      if (r.usuario) actualizarUsuarioLocal(r.usuario);
      cargar();
    } catch (ex) { setErr(ex?.response?.data?.mensaje || 'Error al equipar.'); }
  }

  if (!data) return <div className="text-muted py-4">Cargando tienda de perlas...</div>;

  return (
    <div className="vstack gap-4">
      <div className="page-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="section-eyebrow">Campus Estudiantil · Gamificación</div>
          <h3 className="fw-bold mb-1">Tienda de Mejoras de Perfil (Perlas)</h3>
          <p className="mb-0 text-muted small">
            Canjea tus Perlas ganadas por avatares, marcos, insignias y temas exclusivos para tu perfil.
          </p>
        </div>
        <span className="perla-pill fs-6 px-4 py-2 tabular-nums">
          <i className="bi bi-gem"></i> {data.estudiante?.perlas_disponibles} Perlas
        </span>
      </div>

      {msg && <div className="alert alert-success py-2 mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}

      <div className="row g-3">
        {data.cosmeticos.map((c) => (
          <div className="col-sm-6 col-lg-3" key={c.codigo}>
            <div className="card stat-card hoverable p-3 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge badge-brand-soft text-capitalize">{c.tipo.replace('_', ' ')}</span>
                  <span className="kpi-icon kpi-icon-brand" style={{ width: 38, height: 38 }}>
                    <i className={`bi ${c.icono_o_asset}`}></i>
                  </span>
                </div>
                <h6 className="fw-bold">{c.nombre}</h6>
                <p className="small text-muted mb-3">{c.descripcion}</p>
              </div>
              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <strong className="text-primary tabular-nums">{c.precio_perlas} <i className="bi bi-gem"></i></strong>
                {c.comprado ? (
                  c.equipado ? (
                    <span className="badge bg-success rounded-pill px-3 py-2">Equipado</span>
                  ) : (
                    <button className="btn btn-outline-primary btn-sm" onClick={() => equipar(c.codigo)}>Equipar</button>
                  )
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => comprar(c.codigo)}>Comprar</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card stat-card p-4 h-100">
            <h6 className="fw-bold mb-3"><i className="bi bi-trophy text-primary me-2"></i>Mis Logros</h6>
            <ul className="list-group list-group-flush">
              {data.logros.map((l) => (
                <li key={l.codigo} className="list-group-item bg-transparent d-flex justify-content-between align-items-center px-0">
                  <div>
                    <div className="small fw-semibold">{l.nombre}</div>
                    <small className="text-muted">{l.descripcion}</small>
                  </div>
                  <span className={`badge rounded-pill ${l.obtenido ? 'bg-success' : 'badge-neutral'}`}>
                    {l.obtenido ? 'Logrado' : `+${l.recompensa_perlas}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card stat-card p-4 h-100">
            <h6 className="fw-bold mb-3"><i className="bi bi-bar-chart text-primary me-2"></i>Ranking del Colegio</h6>
            <table className="table table-modern table-sm">
              <thead><tr><th>#</th><th>Estudiante</th><th>Perlas</th><th>Nota</th></tr></thead>
              <tbody>
                {data.ranking.map((r, i) => (
                  <tr key={r.id_estudiante}>
                    <td className="fw-bold">{i + 1}</td>
                    <td className="small fw-semibold">{r.nombre}</td>
                    <td><span className="badge badge-brand-soft">{r.perlas_disponibles}</span></td>
                    <td className="fw-semibold">{Number(r.nota_curso ?? 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card stat-card p-4 h-100">
            <h6 className="fw-bold mb-3"><i className="bi bi-clock-history text-primary me-2"></i>Historial de Perlas</h6>
            <ul className="list-group list-group-flush">
              {data.movimientos.slice(0, 8).map((m, idx) => (
                <li key={`${m.fecha}-${idx}`} className="list-group-item bg-transparent d-flex justify-content-between px-0 small">
                  <span>{m.descripcion}</span>
                  <strong className={m.cantidad >= 0 ? 'text-success' : 'text-danger'}>
                    {m.cantidad >= 0 ? `+${m.cantidad}` : m.cantidad}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

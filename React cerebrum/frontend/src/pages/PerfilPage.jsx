import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { actualizarPerfil } from '../api/authService';

export default function PerfilPage() {
  const { usuario, actualizarUsuarioLocal } = useAuth();
  const [form, setForm] = useState({
    primer_nombre: usuario?.primer_nombre || '',
    segundo_nombre: usuario?.segundo_nombre || '',
    primer_apellido: usuario?.primer_apellido || '',
    segundo_apellido: usuario?.segundo_apellido || '',
    telefono: usuario?.telefono || '',
    contrasena_actual: '',
    contrasena_nueva: '',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function guardar(e) {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await actualizarPerfil(form);
      if (res.usuario) actualizarUsuarioLocal(res.usuario);
      setForm({ ...form, contrasena_actual: '', contrasena_nueva: '' });
      setMsg(res.mensaje);
    } catch (ex) {
      setErr(ex?.response?.data?.mensaje || 'No se pudo actualizar el perfil.');
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card stat-card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <h4 className="fw-bold mb-1">Mi Perfil ({usuario?.rol})</h4>
              <p className="text-muted small mb-0">{usuario?.correo} · {usuario?.tipo_documento || 'Doc'} {usuario?.numero_documento || ''}</p>
            </div>
            <span className="badge badge-brand-soft rounded-pill px-3 py-2 text-uppercase">{usuario?.rol}</span>
          </div>

          {msg && <div className="alert alert-success py-2">{msg}</div>}
          {err && <div className="alert alert-danger py-2">{err}</div>}

          <form onSubmit={guardar} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Primer Nombre *</label>
              <input className="form-control" value={form.primer_nombre} onChange={(e) => setForm({ ...form, primer_nombre: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Segundo Nombre</label>
              <input className="form-control" value={form.segundo_nombre} onChange={(e) => setForm({ ...form, segundo_nombre: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Primer Apellido *</label>
              <input className="form-control" value={form.primer_apellido} onChange={(e) => setForm({ ...form, primer_apellido: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Segundo Apellido</label>
              <input className="form-control" value={form.segundo_apellido} onChange={(e) => setForm({ ...form, segundo_apellido: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Teléfono</label>
              <input className="form-control" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
            </div>
            <div className="col-12"><hr className="my-1" /><small className="text-muted fw-semibold">Cambiar contraseña (opcional)</small></div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Contraseña actual</label>
              <input type="password" className="form-control" value={form.contrasena_actual} onChange={(e) => setForm({ ...form, contrasena_actual: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Nueva contraseña</label>
              <input type="password" className="form-control" value={form.contrasena_nueva} onChange={(e) => setForm({ ...form, contrasena_nueva: e.target.value })} />
            </div>
            <div className="col-12">
              <button className="btn btn-primary fw-semibold px-4">Guardar Cambios</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

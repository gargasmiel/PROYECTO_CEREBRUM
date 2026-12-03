import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerCursosPublicos } from '../api/authService';
import { useAuth } from '../context/useAuth';
import logoIsotipoBlanco from '../assets/logo-isotipo-blanco.png';

export default function RegistroPage() {
  const { registrarEstudiante } = useAuth();
  const navigate = useNavigate();

  const [cursos, setCursos] = useState([]);
  const [form, setForm] = useState({
    primer_nombre: '',
    segundo_nombre: '',
    primer_apellido: '',
    segundo_apellido: '',
    tipo_documento: 'TI',
    numero_documento: '',
    telefono: '',
    id_curso: '5',
    correo: '',
    contrasena: '',
    confirmar: '',
  });
  const [verPass, setVerPass] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerCursosPublicos()
      .then((r) => {
        const lista = r.cursos || [];
        setCursos(lista);
        if (lista.length > 0 && !lista.some((c) => String(c.id_curso) === form.id_curso)) {
          setForm((prev) => ({ ...prev, id_curso: String(lista[0].id_curso) }));
        }
      })
      .catch(() => {});
  }, [form.id_curso]);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (form.contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (form.contrasena !== form.confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      await registrarEstudiante({
        primer_nombre: form.primer_nombre,
        segundo_nombre: form.segundo_nombre,
        primer_apellido: form.primer_apellido,
        segundo_apellido: form.segundo_apellido,
        tipo_documento: form.tipo_documento,
        numero_documento: form.numero_documento,
        telefono: form.telefono,
        id_curso: Number(form.id_curso),
        correo: form.correo,
        contrasena: form.contrasena,
      });
      navigate('/estudiante/diagnostico?nuevo=1', { replace: true });
    } catch (ex) {
      setError(ex?.response?.data?.mensaje || 'No se pudo completar el registro.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="min-vh-100 auth-bg py-4 px-3 d-flex align-items-center justify-content-center">
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="card stat-card rounded-4 overflow-hidden">
          <div className="row g-0">
            <div className="col-lg-4 hero-gradient p-4 p-md-5 d-flex flex-column justify-content-between">
              <div>
                <Link to="/" className="d-inline-flex align-items-center gap-2 text-white text-decoration-none mb-4">
                  <img src={logoIsotipoBlanco} alt="CEREBRUM" width="46" height="46" />
                  <span className="fs-5 fw-bold">CEREBRUM</span>
                </Link>

                <span className="badge glass-pill rounded-pill px-3 py-1 mb-3">
                  Cuenta Exclusiva de Estudiante
                </span>
                <h2 className="h4 fw-bold mb-3">Crea tu cuenta y comienza tu ruta escolar</h2>
                <p className="small banner-subtitle mb-4">
                  Al completar tus datos quedarás matriculado automáticamente en tu curso (1° a 11°) y pasarás directo a tu encuesta diagnóstica de 15 preguntas ABCD.
                </p>

                <div className="vstack gap-3 small">
                  <div className="d-flex gap-2 align-items-start">
                    <i className="bi bi-1-circle-fill fs-5 text-white"></i>
                    <div><strong>Registro y Matrícula:</strong> Elige tu grado actual (1°–11°).</div>
                  </div>
                  <div className="d-flex gap-2 align-items-start">
                    <i className="bi bi-2-circle-fill fs-5 text-white"></i>
                    <div><strong>Diagnóstico Inmediato:</strong> 15 preguntas ABCD para medir tu nivel base.</div>
                  </div>
                  <div className="d-flex gap-2 align-items-start">
                    <i className="bi bi-3-circle-fill fs-5 text-white"></i>
                    <div><strong>Biblioteca y Perlas:</strong> Estudia, supera el 80% y personaliza tu perfil.</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-top divider-light small banner-subtitle">
                <i className="bi bi-shield-lock me-1"></i>
                ¿Eres Profesor o Coordinador? Tu cuenta y asignaciones se crean desde Administración.
              </div>
            </div>

            <div className="col-lg-8 bg-white p-4 p-md-5">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="badge badge-brand rounded-pill px-3 py-2">Paso 1 · Registro y Matrícula</span>
                <span className="badge badge-neutral rounded-pill px-3 py-2">Paso 2 · Diagnóstico (15 ABCD)</span>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                <div>
                  <h1 className="h4 fw-bold mb-1">Registro de Estudiante</h1>
                  <p className="text-muted small mb-0">Completa tus datos requeridos para matricularte e iniciar el diagnóstico</p>
                </div>
                <span className="badge badge-brand-soft px-3 py-2 rounded-pill">
                  Rol asignado: Estudiante
                </span>
              </div>

              {error && (
                <div className="alert alert-danger py-2 small">
                  <i className="bi bi-exclamation-circle me-1"></i> {error}
                </div>
              )}

              <form onSubmit={enviar} className="row g-3">
                <div className="col-12">
                  <div className="small fw-bold text-primary text-uppercase">1. Datos Personales</div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Primer Nombre *</label>
                  <input
                    className="form-control"
                    placeholder="Ej. Valeria"
                    value={form.primer_nombre}
                    onChange={(e) => setForm({ ...form, primer_nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Segundo Nombre</label>
                  <input
                    className="form-control"
                    placeholder="Opcional"
                    value={form.segundo_nombre}
                    onChange={(e) => setForm({ ...form, segundo_nombre: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Primer Apellido *</label>
                  <input
                    className="form-control"
                    placeholder="Ej. Gómez"
                    value={form.primer_apellido}
                    onChange={(e) => setForm({ ...form, primer_apellido: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Segundo Apellido</label>
                  <input
                    className="form-control"
                    placeholder="Opcional"
                    value={form.segundo_apellido}
                    onChange={(e) => setForm({ ...form, segundo_apellido: e.target.value })}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Tipo Doc. *</label>
                  <select
                    className="form-select"
                    value={form.tipo_documento}
                    onChange={(e) => setForm({ ...form, tipo_documento: e.target.value })}
                  >
                    <option value="TI">TI — Tarjeta Identidad</option>
                    <option value="CC">CC — Cédula</option>
                    <option value="RC">RC — Registro Civil</option>
                    <option value="CE">CE — Cédula Extranjería</option>
                    <option value="PAS">PAS — Pasaporte</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Número Documento *</label>
                  <input
                    className="form-control"
                    placeholder="Ej. 1045112233"
                    value={form.numero_documento}
                    onChange={(e) => setForm({ ...form, numero_documento: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Teléfono</label>
                  <input
                    className="form-control"
                    placeholder="Ej. 3001234567"
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  />
                </div>

                <div className="col-12 mt-3">
                  <div className="small fw-bold text-primary text-uppercase">2. Curso a Matricular (1° a 11°)</div>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Selecciona tu Grado Escolar *</label>
                  <select
                    className="form-select"
                    value={form.id_curso}
                    onChange={(e) => setForm({ ...form, id_curso: e.target.value })}
                    required
                  >
                    {cursos.map((c) => (
                      <option key={c.id_curso} value={c.id_curso}>
                        {c.nombre} — ({c.nivel_escolar})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 mt-3">
                  <div className="small fw-bold text-primary text-uppercase">3. Cuenta de Acceso</div>
                </div>

                <div className="col-md-12">
                  <label className="form-label small fw-semibold">Correo Electrónico *</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="estudiante@correo.com"
                    value={form.correo}
                    onChange={(e) => setForm({ ...form, correo: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Contraseña *</label>
                  <div className="input-group">
                    <input
                      type={verPass ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Mínimo 6 caracteres"
                      value={form.contrasena}
                      onChange={(e) => setForm({ ...form, contrasena: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setVerPass((v) => !v)}
                      tabIndex={-1}
                    >
                      <i className={`bi ${verPass ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Confirmar Contraseña *</label>
                  <input
                    type={verPass ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Repite tu contraseña"
                    value={form.confirmar}
                    onChange={(e) => setForm({ ...form, confirmar: e.target.value })}
                    required
                  />
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg w-100 fw-semibold rounded-3"
                    disabled={enviando}
                  >
                    {enviando ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creando cuenta y matrícula...
                      </>
                    ) : (
                      'Crear Cuenta e Iniciar Encuesta Diagnóstica'
                    )}
                  </button>
                </div>

                <div className="col-12 text-center small text-muted mt-3">
                  ¿Ya tienes cuenta en CEREBRUM?{' '}
                  <Link to="/login" className="fw-semibold text-decoration-none">
                    Inicia Sesión aquí
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import logoCompleto from '../assets/logo-completo.png';
import logoIsotipoBlanco from '../assets/logo-isotipo-blanco.png';

const DEMOS = [
  { rol: 'Admin', correo: 'admin@cerebrum.edu.co', pass: 'Admin123*', icon: 'bi-shield-lock' },
  { rol: 'Academia', correo: 'colegio@sanjose.edu.co', pass: 'Academia123*', icon: 'bi-building' },
  { rol: 'Profesor', correo: 'prof.matematicas@sanjose.edu.co', pass: 'Profesor123*', icon: 'bi-person-workspace' },
  { rol: 'Mateo (4° a 5°)', correo: 'mateo.silva@sanjose.edu.co', pass: 'Estudiante123*', icon: 'bi-mortarboard' },
  { rol: 'Sofía (5°)', correo: 'sofia.rojas@sanjose.edu.co', pass: 'Estudiante123*', icon: 'bi-mortarboard-fill' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const usr = await login(correo, contrasena);
      const rutas = {
        admin: '/admin',
        academia: '/academia',
        profesor: '/profesor',
        estudiante: '/estudiante',
      };
      navigate(rutas[usr.rol] || '/', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo conectar con el servidor.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3 auth-bg">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="card stat-card rounded-4 overflow-hidden">
          <div className="row g-0">
            <div className="col-lg-5 hero-gradient p-4 p-md-5 d-none d-lg-flex flex-column justify-content-between">
              <div>
                <Link to="/" className="d-inline-flex align-items-center gap-2 text-white text-decoration-none mb-4">
                  <img src={logoIsotipoBlanco} alt="CEREBRUM" width="46" height="46" />
                  <span className="fs-5 fw-bold">CEREBRUM</span>
                </Link>

                <span className="badge glass-pill rounded-pill px-3 py-1 mb-3">
                  Acceso Institucional Unificado
                </span>
                <h2 className="h4 fw-bold mb-3">Tu campus académico en un solo lugar</h2>
                <p className="small banner-subtitle mb-4">
                  Ingresa con tu correo asignado para acceder a tu panel administrativo, coordinación, aula docente o ruta estudiantil.
                </p>

                <div className="vstack gap-2 small banner-subtitle">
                  <div><i className="bi bi-check2-circle me-2 text-white"></i>Grados 1° a 11° totalmente habilitados</div>
                  <div><i className="bi bi-check2-circle me-2 text-white"></i>Encuesta diagnóstica y comparativo anual</div>
                  <div><i className="bi bi-check2-circle me-2 text-white"></i>Biblioteca obligatoria y evaluaciones ABCD</div>
                </div>
              </div>

              <div className="pt-3 border-top divider-light small banner-subtitle">
                Los perfiles de Profesor y Academia son habilitados directamente por Administración.
              </div>
            </div>

            <div className="col-lg-7 bg-white p-4 p-md-5">
              <div className="text-center text-lg-start mb-4">
                <div className="d-lg-none mb-2">
                  <img src={logoCompleto} alt="CEREBRUM" height="88" />
                </div>
                <div className="section-eyebrow">Bienvenido de nuevo</div>
                <h1 className="h4 fw-bold mb-1">Iniciar Sesión</h1>
                <p className="text-muted small mb-0">
                  Ingresa tus credenciales para continuar en CEREBRUM
                </p>
              </div>

              {error && (
                <div className="alert alert-danger py-2 small">
                  <i className="bi bi-exclamation-triangle-fill me-1"></i> {error}
                </div>
              )}

              <form onSubmit={manejarEnvio} className="vstack gap-3">
                <div>
                  <label className="form-label small fw-semibold" htmlFor="correo">Correo electrónico</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light"><i className="bi bi-envelope"></i></span>
                    <input
                      id="correo"
                      type="email"
                      className="form-control"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="usuario@institucion.edu.co"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-semibold" htmlFor="contrasena">Contraseña</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light"><i className="bi bi-key"></i></span>
                    <input
                      id="contrasena"
                      type={verPass ? 'text' : 'password'}
                      className="form-control"
                      value={contrasena}
                      onChange={(e) => setContrasena(e.target.value)}
                      placeholder="Ingresa tu contraseña"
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

                <button type="submit" className="btn btn-primary btn-lg w-100 mt-1" disabled={enviando}>
                  {enviando ? 'Verificando credenciales...' : 'Ingresar a mi Panel'}
                </button>
              </form>

              <div className="badge-brand-soft rounded-3 mt-4 mb-3 p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="small">
                  <div className="fw-bold">¿Eres estudiante nuevo?</div>
                  <span className="text-muted">Crea tu cuenta con tu grado e inicia tu diagnóstico.</span>
                </div>
                <Link to="/registro" className="btn btn-primary btn-sm">
                  Crear Cuenta
                </Link>
              </div>

              <div className="border-top pt-3 mt-2">
                <div className="small text-muted mb-2 fw-semibold">Accesos rápidos de demostración:</div>
                <div className="d-flex flex-wrap gap-1">
                  {DEMOS.map((d) => (
                    <button
                      key={d.correo}
                      type="button"
                      className="btn btn-outline-secondary btn-sm rounded-pill"
                      onClick={() => { setCorreo(d.correo); setContrasena(d.pass); }}
                    >
                      <i className={`bi ${d.icon} me-1`}></i>{d.rol}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-center text-lg-start mt-4">
                <Link to="/" className="small text-decoration-none fw-semibold">
                  Volver al inicio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

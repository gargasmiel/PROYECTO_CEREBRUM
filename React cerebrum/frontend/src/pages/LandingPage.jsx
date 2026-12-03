import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import logoIsotipo from '../assets/logo-isotipo.png';
import logoIsotipoBlanco from '../assets/logo-isotipo-blanco.png';

const PASOS = [
  ['01', 'Registro y Matrícula', 'El estudiante crea su cuenta en segundos eligiendo su grado escolar de 1° a 11°.'],
  ['02', 'Encuesta Diagnóstica', 'Responde 15 preguntas ABCD base al ingresar al grado y compáralas al promover.'],
  ['03', 'Biblioteca Obligatoria', 'Lee la guía maestra del tema y márcala como vista para desbloquear los niveles.'],
  ['04', '80% y Perlas de Perfil', 'Aprueba cada subtema y evaluación final con >= 80% para avanzar y canjear cosméticos.'],
];

const ROLES = [
  [
    'bi-shield-check',
    'Administrador',
    'Control global del software institucional',
    ['Registra profesores con documento y especialidad', 'Asigna materias y cursos en profesor_materia', 'Crea nuevas asignaturas extensibles'],
  ],
  [
    'bi-building',
    'Academia (Colegio)',
    'Coordinación escolar de 1° a 11°',
    ['Administra estudiantes y matrículas anuales', 'Promueve de grado con comparativo diagnóstico', 'Consulta reportes de notas por intento'],
  ],
  [
    'bi-person-workspace',
    'Profesor',
    'Gestión curricular y seguimiento',
    ['Publica temas y subtemas evaluables', 'Sube guías y fichas a la Biblioteca', 'Gestiona bancos de preguntas 100% ABCD'],
  ],
  [
    'bi-mortarboard',
    'Estudiante',
    'Ruta guiada, boletín y gamificación',
    ['Diagnóstico de 15 preguntas al iniciar grado', 'Evaluaciones ABCD con retroalimentación inmediata', 'Acumula Perlas para mejorar su perfil'],
  ],
];

export default function LandingPage() {
  const { usuario } = useAuth();
  const rutas = { admin: '/admin', academia: '/academia', profesor: '/profesor', estudiante: '/estudiante' };

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <nav className="landing-nav sticky-top py-3">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <img src={logoIsotipo} alt="CEREBRUM" width="38" height="38" />
            <div>
              <span className="fs-5 fw-bold text-dark lh-1 d-block">CEREBRUM</span>
              <small className="text-muted" style={{ fontSize: '0.72rem' }}>Plataforma Escolar Integral</small>
            </div>
          </Link>

          <div className="d-none d-md-flex align-items-center gap-4 small fw-semibold">
            <a href="#como-funciona" className="text-decoration-none text-muted">Cómo funciona</a>
            <a href="#roles" className="text-decoration-none text-muted">Módulos</a>
            <a href="#grados" className="text-decoration-none text-muted">Cobertura 1°–11°</a>
          </div>

          <div className="d-flex gap-2">
            {!usuario ? (
              <>
                <Link to="/login" className="btn btn-outline-primary btn-sm px-3 py-2">
                  Iniciar Sesión
                </Link>
                <Link to="/registro" className="btn btn-primary btn-sm px-3 py-2">
                  Crear Cuenta Estudiante
                </Link>
              </>
            ) : (
              <Link to={rutas[usuario.rol]} className="btn btn-primary btn-sm px-4 py-2">
                Ir a mi Panel
              </Link>
            )}
          </div>
        </div>
      </nav>

      <section className="hero-surface py-5">
        <div className="container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge badge-brand-soft rounded-pill px-3 py-2 mb-3">
                Software Completo Institucional · Grados 1° a 11°
              </span>
              <h1 className="display-5 fw-bold mb-3 lh-sm">
                Refuerzo académico <span className="text-primary">claro y medible</span> para todo el colegio
              </h1>
              <p className="text-muted fs-6 lh-base mb-4">
                Unifica diagnóstico inicial, Biblioteca de lectura obligatoria, niveles evaluables 100% ABCD al 80%,
                boletín jerárquico por intento y gamificación con Perlas en Español, Sociales, Ciencias Naturales y Matemáticas.
              </p>

              <div className="d-flex flex-wrap gap-2 mb-4">
                <Link to={usuario ? rutas[usuario.rol] : '/registro'} className="btn btn-primary btn-lg px-4">
                  {usuario ? 'Continuar Aprendiendo' : 'Registrarme como Estudiante'}
                </Link>
                {!usuario && (
                  <Link to="/login" className="btn btn-outline-primary btn-lg px-4">
                    Iniciar Sesión
                  </Link>
                )}
              </div>

              <div className="row g-3 pt-3 border-top">
                {[
                  ['1°–11°', 'Grados activos'],
                  ['4+', 'Materias extensibles'],
                  ['80%', 'Dominio requerido'],
                  ['15 ABCD', 'Diagnóstico por curso'],
                ].map(([num, lbl]) => (
                  <div className="col-6 col-sm-3" key={lbl}>
                    <div className="fw-bold fs-5 text-primary tabular-nums">{num}</div>
                    <div className="text-muted small">{lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="preview-frame">
                <div className="preview-bar">
                  <div className="d-flex gap-2">
                    <span className="preview-dot"></span>
                    <span className="preview-dot"></span>
                    <span className="preview-dot"></span>
                  </div>
                  <span className="small fw-semibold text-muted">Vista previa · Campus Estudiantil 5° Quinto</span>
                  <span className="badge badge-brand rounded-pill">65 Perlas</span>
                </div>

                <div className="p-4 vstack gap-3">
                  <div className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center gap-2">
                    <div>
                      <div className="section-eyebrow">Encuesta Diagnóstica</div>
                      <div className="fw-bold small">Evolución 4° (66.7%) a 5° (86.7%)</div>
                    </div>
                    <span className="badge bg-success-subtle text-success">+20.0% avance</span>
                  </div>

                  <div className="p-3 rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold small">Matemáticas · Operadores Básicos 1</span>
                      <span className="badge badge-brand-soft">Nota 4.50</span>
                    </div>
                    <div className="vstack gap-2 small">
                      <div className="d-flex justify-content-between align-items-center text-muted">
                        <span><i className="bi bi-check-circle-fill text-success me-2"></i>1. Guía en Biblioteca marcada vista</span>
                        <span>Completado</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center text-muted">
                        <span><i className="bi bi-check-circle-fill text-success me-2"></i>2. Subtema Suma y Resta (Intento #1)</span>
                        <span className="fw-semibold text-dark">90%</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center text-muted">
                        <span><i className="bi bi-circle text-primary me-2"></i>3. Multiplicación y División Exacta</span>
                        <span className="badge badge-brand-soft">Habilitado</span>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center pt-1 small text-muted">
                    <span><i className="bi bi-shield-check text-primary me-1"></i> Base 3FN de 11 tablas optimizadas</span>
                    <span className="fw-semibold text-primary">1.995 preguntas ABCD</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="container py-5">
        <div className="mb-4">
          <div className="section-eyebrow">Metodología Guiada</div>
          <h2 className="h3 fw-bold mb-1">¿Cómo funciona la ruta de aprendizaje?</h2>
          <p className="text-muted small mb-0">Cuatro pasos claros desde la matrícula hasta el dominio completo de cada grado.</p>
        </div>

        <div className="row g-3">
          {PASOS.map(([num, titulo, desc]) => (
            <div className="col-md-6 col-lg-3" key={num}>
              <div className="card stat-card hoverable p-4 h-100">
                <div className="step-number-lg mb-3">{num}</div>
                <h6 className="fw-bold mb-2">{titulo}</h6>
                <p className="text-muted small mb-0 lh-base">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="roles" className="py-5 border-top" style={{ backgroundColor: '#FAF9FD' }}>
        <div className="container">
          <div className="mb-4">
            <div className="section-eyebrow">Ecosistema Unificado</div>
            <h2 className="h3 fw-bold mb-1">4 Roles Conectados en una Misma Plataforma</h2>
            <p className="text-muted small mb-0">Cada perfil accede exactamente a las herramientas que necesita sin pasos innecesarios.</p>
          </div>

          <div className="row g-3">
            {ROLES.map(([icon, nombre, sub, items]) => (
              <div className="col-md-6" key={nombre}>
                <div className="card stat-card hoverable p-4 h-100">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="kpi-icon kpi-icon-brand">
                      <i className={`bi ${icon}`}></i>
                    </span>
                    <div>
                      <h5 className="fw-bold mb-0">{nombre}</h5>
                      <small className="text-muted">{sub}</small>
                    </div>
                  </div>
                  <ul className="list-unstyled vstack gap-2 mb-0 small text-muted">
                    {items.map((it) => (
                      <li key={it}>
                        <i className="bi bi-check2-circle text-primary me-2"></i>
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="grados" className="container py-5">
        <div className="cta-band p-4 p-md-5 d-flex flex-wrap justify-content-between align-items-center gap-4">
          <div className="d-flex align-items-center gap-3" style={{ maxWidth: 620 }}>
            <img src={logoIsotipoBlanco} alt="CEREBRUM" width="54" height="54" className="d-none d-sm-block" />
            <div>
              <h3 className="fw-bold mb-1">Listo para Primaria (1°–5°), Secundaria (6°–9°) y Media (10°–11°)</h3>
              <p className="banner-subtitle small mb-0">
                Crea tu cuenta estudiantil para presentar tu diagnóstico o inicia sesión con tus credenciales institucionales.
              </p>
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to={usuario ? rutas[usuario.rol] : '/registro'} className="btn btn-banner-primary px-4 py-2">
              {usuario ? 'Ir a mi Panel' : 'Crear Cuenta Estudiante'}
            </Link>
            {!usuario && (
              <Link to="/login" className="btn btn-banner-ghost px-4 py-2">
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-white border-top py-4 mt-auto">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
          <div className="d-flex align-items-center gap-2">
            <img src={logoIsotipo} alt="CEREBRUM" width="24" height="24" />
            <span className="fw-semibold text-dark">CEREBRUM</span>
            <span>· Plataforma Escolar Completa (1° a 11°)</span>
          </div>
          <span>Sin límites · Biblioteca · Evaluaciones ABCD (80%) · Perlas</span>
        </div>
      </footer>
    </div>
  );
}

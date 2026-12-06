import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import logoIsotipoBlanco from '../assets/logo-isotipo-blanco.png';

const MENUS_POR_ROL = {
  admin: [
    { to: '/admin', icon: 'bi-speedometer2', label: 'Panel Global', end: true },
    { to: '/admin/usuarios', icon: 'bi-people-fill', label: 'Profesores y Cuentas' },
    { to: '/admin/materias', icon: 'bi-book-half', label: 'Materias Curriculares' },
    { to: '/admin/estudiantes', icon: 'bi-mortarboard', label: 'Estudiantes y Matrículas' },
    { to: '/admin/contenidos', icon: 'bi-journal-richtext', label: 'Currículo y Biblioteca' },
    { to: '/admin/reportes', icon: 'bi-bar-chart-line', label: 'Reportes y Notas' },
  ],
  academia: [
    { to: '/academia', icon: 'bi-speedometer2', label: 'Panel Colegio', end: true },
    { to: '/academia/profesores', icon: 'bi-person-workspace', label: 'Profesores' },
    { to: '/academia/estudiantes', icon: 'bi-mortarboard', label: 'Estudiantes y Matrículas' },
    { to: '/academia/contenidos', icon: 'bi-journal-richtext', label: 'Currículo y Biblioteca' },
    { to: '/academia/reportes', icon: 'bi-bar-chart-line', label: 'Reportes y Notas' },
  ],
  profesor: [
    { to: '/profesor', icon: 'bi-speedometer2', label: 'Panel Docente', end: true },
    { to: '/profesor/contenidos', icon: 'bi-journal-richtext', label: 'Temas, Biblioteca y ABCD' },
    { to: '/profesor/seguimiento', icon: 'bi-clipboard-data', label: 'Seguimiento y Notas' },
  ],
  estudiante: [
    { to: '/estudiante', icon: 'bi-house-heart', label: 'Mi Inicio', end: true },
    { to: '/estudiante/diagnostico', icon: 'bi-clipboard2-pulse', label: 'Encuesta Diagnóstica' },
    { to: '/estudiante/biblioteca', icon: 'bi-book', label: 'Biblioteca' },
    { to: '/estudiante/ruta', icon: 'bi-signpost-split', label: 'Mis Materias' },
    { to: '/estudiante/notas', icon: 'bi-award', label: 'Boletín de Notas' },
    { to: '/estudiante/tienda', icon: 'bi-gem', label: 'Tienda de Perlas' },
  ],
};

const NOMBRE_ROL = {
  admin: 'Administrador',
  academia: 'Coordinación',
  profesor: 'Profesor',
  estudiante: 'Estudiante',
};

export default function AppLayout({ children }) {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  if (!usuario) return null;

  const menu = MENUS_POR_ROL[usuario.rol] || [];
  const eq = usuario.cosmeticos_equipados || {};
  const avatarIcon = eq.avatar?.icono_o_asset || 'bi-person-fill';
  const marcoClass = eq.marco?.icono_o_asset || '';
  const temaClass = eq.tema_perfil?.icono_o_asset || '';
  const insigniaIcon = eq.insignia_visual?.icono_o_asset || '';
  const rolTexto = NOMBRE_ROL[usuario.rol] || usuario.rol;

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <div className={`cerebrum-shell ${temaClass}`}>
      {menuAbierto && <div className="sidebar-backdrop d-lg-none" onClick={() => setMenuAbierto(false)} />}

      <aside className={`cerebrum-sidebar p-3 ${menuAbierto ? 'abierto' : ''}`}>
        <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom divider-light">
          <div className="d-flex align-items-center gap-2">
            <img src={logoIsotipoBlanco} alt="CEREBRUM" width="38" height="38" />
            <div>
              <div className="fw-bold lh-1">CEREBRUM</div>
              <span className="badge glass-pill mt-1" style={{ fontSize: '0.68rem' }}>
                {rolTexto}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-banner-ghost d-lg-none border-0"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <nav className="nav flex-column flex-grow-1">
          <div className="sidebar-section-label">Módulos</div>
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuAbierto(false)}
              className="nav-link d-flex align-items-center gap-2"
            >
              <i className={`bi ${item.icon} fs-6`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="mt-3 pt-3 border-top divider-light">
            <div className="sidebar-section-label">Cuenta</div>
            <NavLink
              to="/perfil"
              onClick={() => setMenuAbierto(false)}
              className="nav-link d-flex align-items-center gap-2"
            >
              <i className="bi bi-person-gear fs-6"></i>
              <span>Mi Perfil</span>
            </NavLink>
          </div>
        </nav>

        <div className="pt-3 border-top divider-light">
          <button onClick={salir} className="btn btn-banner-ghost btn-sm w-100 py-2">
            <i className="bi bi-box-arrow-left me-2"></i>Cerrar Sesión
          </button>
        </div>
      </aside>

      <div className="cerebrum-main">
        <header className="cerebrum-topbar d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-light border d-lg-none"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
            >
              <i className="bi bi-list fs-5"></i>
            </button>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-bold">
                {usuario.rol === 'admin'
                  ? 'Administración General'
                  : usuario.rol === 'academia'
                    ? 'Coordinación Académica'
                    : usuario.rol === 'profesor'
                      ? 'Aula Docente CEREBRUM'
                      : 'Campus Estudiantil'}
              </span>
              {usuario.matricula_activa && (
                <span className="badge badge-brand-soft px-2 py-1 rounded-pill">
                  <i className="bi bi-mortarboard-fill me-1"></i>
                  {usuario.matricula_activa.curso_nombre} · {usuario.matricula_activa.anio_lectivo}
                </span>
              )}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">
            {usuario.rol === 'estudiante' && (
              <>
                <NavLink to="/estudiante/tienda" className="text-decoration-none perla-pill small">
                  <i className="bi bi-gem"></i>
                  <span>{usuario.perlas_disponibles ?? 0} Perlas</span>
                </NavLink>
                <span className="badge badge-brand-soft px-2 py-2 rounded-pill">
                  <i className="bi bi-fire text-primary me-1"></i> {usuario.racha_actual ?? 0}d
                </span>
              </>
            )}

            <NavLink to="/perfil" className="text-decoration-none text-reset d-flex align-items-center gap-2">
              <span className={`avatar-badge ${marcoClass}`}>
                <i className={`bi ${avatarIcon}`}></i>
              </span>
              <div className="lh-sm d-none d-sm-block">
                <div className="fw-semibold small">
                  {usuario.nombre_completo}
                  {insigniaIcon && <i className={`bi ${insigniaIcon} text-primary ms-1`}></i>}
                </div>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>{usuario.correo}</small>
              </div>
            </NavLink>
          </div>
        </header>

        <main className="cerebrum-content">{children}</main>
      </div>
    </div>
  );
}

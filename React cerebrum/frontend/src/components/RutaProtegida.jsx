import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function RutaProtegida({ rolesPermitidos, children }) {
  const { usuario } = useAuth();
  const location = useLocation();
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }
  // Tras un reseteo administrativo el usuario solo puede ir a su perfil hasta cambiar la clave.
  if (usuario.debe_cambiar_contrasena && location.pathname !== '/perfil') {
    return <Navigate to="/perfil" replace />;
  }
  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    const rutas = {
      admin: '/admin',
      academia: '/academia',
      profesor: '/profesor',
      estudiante: '/estudiante',
    };
    return <Navigate to={rutas[usuario.rol] || '/'} replace />;
  }
  return children;
}

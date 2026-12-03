import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function RutaProtegida({ rolesPermitidos, children }) {
  const { usuario } = useAuth();
  if (!usuario) {
    return <Navigate to="/login" replace />;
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

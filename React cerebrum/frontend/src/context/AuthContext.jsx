import { useState, useCallback } from 'react';
import AuthContext from './AuthContext';
import { iniciarSesion, obtenerPerfil, registrarEstudiantePublico } from '../api/authService';

function cargarUsuarioGuardado() {
  const usuarioGuardado = localStorage.getItem('usuario');
  const tokenGuardado = localStorage.getItem('token');
  if (!usuarioGuardado || !tokenGuardado) return null;
  try {
    return JSON.parse(usuarioGuardado);
  } catch {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(cargarUsuarioGuardado);

  const login = useCallback(async (correo, contrasena) => {
    const sesion = await iniciarSesion(correo, contrasena);
    localStorage.setItem('token', sesion.token);
    localStorage.setItem('usuario', JSON.stringify(sesion.usuario));
    setUsuario(sesion.usuario);
    return sesion.usuario;
  }, []);

  const registrarEstudiante = useCallback(async (payload) => {
    const sesion = await registrarEstudiantePublico(payload);
    localStorage.setItem('token', sesion.token);
    localStorage.setItem('usuario', JSON.stringify(sesion.usuario));
    setUsuario(sesion.usuario);
    return sesion;
  }, []);

  const recargarPerfil = useCallback(async () => {
    const data = await obtenerPerfil();
    if (data?.usuario) {
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      setUsuario(data.usuario);
    }
    return data?.usuario;
  }, []);

  const actualizarUsuarioLocal = useCallback((nuevo) => {
    localStorage.setItem('usuario', JSON.stringify(nuevo));
    setUsuario(nuevo);
  }, []);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        login,
        registrarEstudiante,
        cerrarSesion,
        recargarPerfil,
        actualizarUsuarioLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

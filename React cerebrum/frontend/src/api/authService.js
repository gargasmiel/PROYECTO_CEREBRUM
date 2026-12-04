import axiosClient from './axiosClient';

export async function obtenerCursosPublicos() {
  const { data } = await axiosClient.get('/auth/cursos');
  return data;
}

export async function registrarEstudiantePublico(payload) {
  const { data } = await axiosClient.post('/auth/registro', payload);
  return data;
}

export async function iniciarSesion(correo, contrasena) {
  const { data } = await axiosClient.post('/auth/login', { correo, contrasena });
  return data;
}

export async function obtenerPerfil() {
  const { data } = await axiosClient.get('/auth/perfil');
  return data;
}

export async function actualizarPerfil(payload) {
  const { data } = await axiosClient.put('/auth/perfil', payload);
  return data;
}

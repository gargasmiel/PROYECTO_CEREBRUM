import axiosClient from './axiosClient';

export const getAdminDashboard = () => axiosClient.get('/admin/dashboard').then((r) => r.data);
export const getAdminCatalogos = () => axiosClient.get('/admin/catalogos').then((r) => r.data);

export const getMateriasAdmin = () => axiosClient.get('/admin/materias').then((r) => r.data);
export const crearMateriaAdmin = (payload) => axiosClient.post('/admin/materias', payload).then((r) => r.data);
export const actualizarMateriaAdmin = (id, payload) => axiosClient.put(`/admin/materias/${id}`, payload).then((r) => r.data);
export const estadoMateriaAdmin = (id, activo) => axiosClient.patch(`/admin/materias/${id}/estado`, { activo }).then((r) => r.data);

export const getUsuariosGlobal = () => axiosClient.get('/admin/usuarios').then((r) => r.data);
export const crearUsuarioGlobal = (payload) => axiosClient.post('/admin/usuarios', payload).then((r) => r.data);
export const asignarProfesorAdmin = (idProf, payload) =>
  axiosClient.post(`/admin/profesores/${idProf}/asignaciones`, payload).then((r) => r.data);
export const quitarAsignacionAdmin = (idProf, idCurso, idMateria) =>
  axiosClient.delete(`/admin/profesores/${idProf}/asignaciones`, { params: { id_curso: idCurso, id_materia: idMateria } }).then((r) => r.data);
export const estadoCuentaGlobal = (tipo, id, payload) => axiosClient.patch(`/admin/usuarios/${tipo}/${id}/estado`, payload).then((r) => r.data);

export const restablecerContrasenaAdmin = (id) =>
  axiosClient.post(`/admin/usuarios/${id}/restablecer-contrasena`).then((r) => r.data);
export const getAuditoriaAdmin = (limite = 50) =>
  axiosClient.get('/admin/auditoria', { params: { limite } }).then((r) => r.data);

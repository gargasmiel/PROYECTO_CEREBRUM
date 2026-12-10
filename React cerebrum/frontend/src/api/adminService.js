import axiosClient from './axiosClient';

export const getAdminDashboard = () => axiosClient.get('/admin/dashboard').then((r) => r.data);
export const getAdminCatalogos = () => axiosClient.get('/admin/catalogos').then((r) => r.data);

export const getMateriasAdmin = () => axiosClient.get('/admin/materias').then((r) => r.data);
export const crearMateriaAdmin = (payload) => axiosClient.post('/admin/materias', payload).then((r) => r.data);
export const estadoMateriaAdmin = (id, activo) =>
  axiosClient.patch(`/admin/materias/${id}/estado`, { activo }).then((r) => r.data);

export const getUsuariosGlobal = () => axiosClient.get('/admin/usuarios').then((r) => r.data);
export const crearUsuarioGlobal = (payload) => axiosClient.post('/admin/usuarios', payload).then((r) => r.data);
export const asignarProfesorAdmin = (idProf, payload) =>
  axiosClient.post(`/admin/profesores/${idProf}/asignaciones`, payload).then((r) => r.data);
export const quitarAsignacionAdmin = (idProf, idCurso, idMateria) =>
  axiosClient.delete(`/admin/profesores/${idProf}/asignaciones`, { params: { id_curso: idCurso, id_materia: idMateria } }).then((r) => r.data);
export const estadoCuentaGlobal = (tipo, id, payload) => axiosClient.patch(`/admin/usuarios/${tipo}/${id}/estado`, payload).then((r) => r.data);

export const getAuditoriaAdmin = (limite = 50) =>
  axiosClient.get('/admin/auditoria', { params: { limite } }).then((r) => r.data);

// Materias: editar y eliminar
export const actualizarMateriaAdmin = (id, data) =>
  axiosClient.put(`/admin/materias/${id}`, data).then((r) => r.data);

export const eliminarMateriaAdmin = (id) =>
  axiosClient.delete(`/admin/materias/${id}`).then((r) => r.data);

// Usuarios: editar datos de cualquier cuenta (profesor, academia, admin, estudiante)
export const actualizarUsuarioAdmin = (id, data) =>
  axiosClient.put(`/admin/usuarios/${id}`, data).then((r) => r.data);

// Restablecer contraseña: sin body => el backend genera la clave temporal.
// Con body { contrasena, forzar_cambio } => usa la clave que definió el admin.
export const restablecerContrasenaAdmin = (id, data) =>
  axiosClient.post(`/admin/usuarios/${id}/restablecer-contrasena`, data ?? {}).then((r) => r.data);

// ---------- Matrícula de estudiantes (AdminEstudiantes.jsx) ----------
// Matricular / cambiar de curso: reutiliza la edición de usuario existente, que ya
// acepta id_curso para estudiantes (ver guardarEdicion en AdminUsuarios.jsx).
// Si tu backend exige el resto de campos en ese PUT, crea una ruta dedicada
// PUT /admin/estudiantes/:id/matricula y cambia esta función.
export const matricularEstudianteAdmin = (idUsuario, data) =>
  axiosClient.put(`/admin/usuarios/${idUsuario}`, data).then((r) => r.data);

// NUEVA ruta de backend: quita la matrícula activa del estudiante.
export const retirarMatriculaAdmin = (idUsuario) =>
  axiosClient.delete(`/admin/estudiantes/${idUsuario}/matricula`).then((r) => r.data);

// ---------- Grados y cursos (AdminCursos.jsx) ----------
// NUEVAS rutas de backend.
export const getCursosAdmin = () => axiosClient.get('/admin/cursos').then((r) => r.data); // → { cursos: [...] }
export const crearCursoAdmin = (payload) => axiosClient.post('/admin/cursos', payload).then((r) => r.data);
export const actualizarCursoAdmin = (id, data) =>
  axiosClient.put(`/admin/cursos/${id}`, data).then((r) => r.data);
export const estadoCursoAdmin = (id, activo) =>
  axiosClient.patch(`/admin/cursos/${id}/estado`, { activo }).then((r) => r.data);


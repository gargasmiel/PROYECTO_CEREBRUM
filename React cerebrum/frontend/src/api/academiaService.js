import axiosClient from './axiosClient';

export const getAcademiaDashboard = () => axiosClient.get('/academia/dashboard').then((r) => r.data);

export const getProfesores = () => axiosClient.get('/academia/profesores').then((r) => r.data);
export const crearProfesor = (payload) => axiosClient.post('/academia/profesores', payload).then((r) => r.data);
export const estadoProfesor = (id, activo) => axiosClient.patch(`/academia/profesores/${id}/estado`, { activo }).then((r) => r.data);
export const asignarProfesor = (id, payload) => axiosClient.post(`/academia/profesores/${id}/asignaciones`, payload).then((r) => r.data);
export const quitarAsignacion = (id, id_curso, id_materia) => axiosClient.delete(`/academia/profesores/${id}/asignaciones`, { params: { id_curso, id_materia } }).then((r) => r.data);

export const getEstudiantesAcademia = () => axiosClient.get('/academia/estudiantes').then((r) => r.data);
export const crearEstudianteAcademia = (payload) => axiosClient.post('/academia/estudiantes', payload).then((r) => r.data);
export const estadoEstudianteAcademia = (id, activo) => axiosClient.patch(`/academia/estudiantes/${id}/estado`, { activo }).then((r) => r.data);

export const getMatriculas = () => axiosClient.get('/academia/matriculas').then((r) => r.data);
export const crearMatricula = (payload) => axiosClient.post('/academia/matriculas', payload).then((r) => r.data);
export const promoverMatricula = (id, payload = {}) => axiosClient.patch(`/academia/matriculas/${id}/promover`, payload).then((r) => r.data);

export const getReportesAcademia = () => axiosClient.get('/academia/reportes').then((r) => r.data);

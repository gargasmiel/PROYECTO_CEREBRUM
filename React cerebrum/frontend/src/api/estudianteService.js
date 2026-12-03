import axiosClient from './axiosClient';

export const getEstudianteDashboard = () => axiosClient.get('/estudiante/dashboard').then((r) => r.data);
export const getDiagnostico = () => axiosClient.get('/estudiante/diagnostico').then((r) => r.data);
export const responderDiagnostico = (respuestas) => axiosClient.post('/estudiante/diagnostico/responder', { respuestas }).then((r) => r.data);

export const getMateriasEstudiante = () => axiosClient.get('/estudiante/materias').then((r) => r.data);
export const getRutaMateria = (idMateria) => axiosClient.get(`/estudiante/materias/${idMateria}/temas`).then((r) => r.data);

export const getBibliotecaEstudiante = (params) => axiosClient.get('/estudiante/biblioteca', { params }).then((r) => r.data);
export const marcarTemaVisto = (idTema) => axiosClient.post(`/estudiante/temas/${idTema}/marcar-visto`).then((r) => r.data);

export const iniciarSubtema = (idSubtema) => axiosClient.get(`/estudiante/subtemas/${idSubtema}/iniciar`).then((r) => r.data);
export const enviarSubtema = (idSubtema, payload) => axiosClient.post(`/estudiante/subtemas/${idSubtema}/enviar`, payload).then((r) => r.data);

export const iniciarEvalTema = (idTema) => axiosClient.get(`/estudiante/temas/${idTema}/evaluacion/iniciar`).then((r) => r.data);
export const enviarEvalTema = (idTema, payload) => axiosClient.post(`/estudiante/temas/${idTema}/evaluacion/enviar`, payload).then((r) => r.data);

export const getNotasEstudiante = () => axiosClient.get('/estudiante/notas').then((r) => r.data);
export const getTiendaEstudiante = () => axiosClient.get('/estudiante/tienda').then((r) => r.data);
export const comprarCosmetico = (codigo) => axiosClient.post(`/estudiante/tienda/comprar/${codigo}`).then((r) => r.data);
export const equiparCosmetico = (codigo) => axiosClient.post(`/estudiante/tienda/equipar/${codigo}`).then((r) => r.data);

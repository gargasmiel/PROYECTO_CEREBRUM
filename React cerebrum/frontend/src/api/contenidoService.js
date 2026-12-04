import axiosClient from './axiosClient';

export const getContenidoCatalogos = () => axiosClient.get('/contenido/catalogos').then((r) => r.data);
export const getMateriasContenido = () => axiosClient.get('/contenido/materias').then((r) => r.data);
export const crearMateriaContenido = (payload) => axiosClient.post('/contenido/materias', payload).then((r) => r.data);
export const estadoMateriaContenido = (id, activo) => axiosClient.patch(`/contenido/materias/${id}/estado`, { activo }).then((r) => r.data);
export const getCurriculo = (params) => axiosClient.get('/contenido/curriculo', { params }).then((r) => r.data);
export const crearTema = (payload) => axiosClient.post('/contenido/temas', payload).then((r) => r.data);
export const crearSubtema = (payload) => axiosClient.post('/contenido/subtemas', payload).then((r) => r.data);

export const getBibliotecaAdmin = (params) => axiosClient.get('/contenido/biblioteca', { params }).then((r) => r.data);
export const crearBiblioteca = (payload) => axiosClient.post('/contenido/biblioteca', payload).then((r) => r.data);
export const desactivarBiblioteca = (id) => axiosClient.patch(`/contenido/biblioteca/${id}/desactivar`).then((r) => r.data);

export const getPreguntas = (params) => axiosClient.get('/contenido/preguntas', { params }).then((r) => r.data);
export const crearPregunta = (payload) => axiosClient.post('/contenido/preguntas', payload).then((r) => r.data);
export const desactivarPregunta = (id) => axiosClient.patch(`/contenido/preguntas/${id}/desactivar`).then((r) => r.data);

export const getDiagnosticas = (params) => axiosClient.get('/contenido/diagnostico-preguntas', { params }).then((r) => r.data);
export const crearDiagnostica = (payload) => axiosClient.post('/contenido/diagnostico-preguntas', payload).then((r) => r.data);
export const desactivarDiagnostica = (id) => axiosClient.patch(`/contenido/diagnostico-preguntas/${id}/desactivar`).then((r) => r.data);

export const getSeguimientoDocente = () => axiosClient.get('/contenido/seguimiento').then((r) => r.data);

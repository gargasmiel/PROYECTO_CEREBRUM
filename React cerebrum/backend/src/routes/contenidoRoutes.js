 const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const requerirRol = require('../middlewares/verificarRol');
const ctrl = require('../controllers/contenidoController');

router.use(verificarToken, requerirRol('admin', 'academia', 'profesor'));

router.get('/catalogos', ctrl.catalogos);
router.get('/materias', ctrl.listarMaterias);
router.post('/materias', ctrl.crearMateria);
router.patch('/materias/:id/estado', ctrl.estadoMateria);
router.get('/curriculo', ctrl.listarCurriculo);
router.post('/temas', ctrl.crearTema);
router.put('/temas/:id', ctrl.actualizarTema);
router.post('/subtemas', ctrl.crearSubtema);

router.get('/biblioteca', ctrl.listarBiblioteca);
router.post('/biblioteca', ctrl.crearBiblioteca);
router.patch('/biblioteca/:id/desactivar', ctrl.desactivarBiblioteca);

router.get('/preguntas', ctrl.listarPreguntas);
router.post('/preguntas', ctrl.crearPregunta);
router.patch('/preguntas/:id/desactivar', ctrl.desactivarPregunta);

router.get('/diagnostico-preguntas', ctrl.listarDiagnosticas);
router.post('/diagnostico-preguntas', ctrl.crearDiagnostica);
router.patch('/diagnostico-preguntas/:id/desactivar', ctrl.desactivarPregunta);

router.get('/seguimiento', ctrl.seguimientoEstudiantes);

module.exports = router;

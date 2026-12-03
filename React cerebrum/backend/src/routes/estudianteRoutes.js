const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const requerirRol = require('../middlewares/verificarRol');
const ctrl = require('../controllers/estudianteController');

router.use(verificarToken, requerirRol('estudiante'));

router.get('/dashboard', ctrl.dashboard);

router.get('/diagnostico', ctrl.obtenerDiagnostico);
router.post('/diagnostico/responder', ctrl.responderDiagnostico);

router.get('/materias', ctrl.listarMaterias);
router.get('/materias/:idMateria/temas', ctrl.obtenerRutaMateria);

router.get('/biblioteca', ctrl.obtenerBiblioteca);
router.post('/temas/:idTema/marcar-visto', ctrl.marcarTemaVisto);

router.get('/subtemas/:idSubtema/iniciar', ctrl.iniciarSubtema);
router.post('/subtemas/:idSubtema/enviar', ctrl.enviarSubtema);

router.get('/temas/:idTema/evaluacion/iniciar', ctrl.iniciarEvaluacionTema);
router.post('/temas/:idTema/evaluacion/enviar', ctrl.enviarEvaluacionTema);

router.get('/notas', ctrl.obtenerNotas);

router.get('/tienda', ctrl.obtenerTienda);
router.post('/tienda/comprar/:codigo', ctrl.comprarCosmetico);
router.post('/tienda/equipar/:codigo', ctrl.equiparCosmetico);

module.exports = router;

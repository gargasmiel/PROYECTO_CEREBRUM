const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const requerirRol = require('../middlewares/verificarRol');
const ctrl = require('../controllers/academiaController');

router.use(verificarToken, requerirRol('academia'));

router.get('/dashboard', ctrl.dashboard);

router.get('/profesores', ctrl.listarProfesores);
router.post('/profesores', ctrl.crearProfesor);
router.patch('/profesores/:id/estado', ctrl.estadoProfesor);
router.post('/profesores/:id/asignaciones', ctrl.asignarProfesor);
router.delete('/profesores/:id/asignaciones', ctrl.quitarAsignacion);

router.get('/estudiantes', ctrl.listarEstudiantes);
router.post('/estudiantes', ctrl.crearEstudiante);
router.patch('/estudiantes/:id/estado', ctrl.estadoEstudiante);

router.get('/matriculas', ctrl.listarMatriculas);
router.post('/matriculas', ctrl.crearMatricula);
router.patch('/matriculas/:id/promover', ctrl.promoverMatricula);

router.get('/reportes', ctrl.reportesNotasYDiagnosticos);

module.exports = router;

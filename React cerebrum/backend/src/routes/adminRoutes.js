const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/verificarToken');
const requerirRol = require('../middlewares/verificarRol');
const ctrl = require('../controllers/adminController');

router.use(verificarToken, requerirRol('admin'));

router.get('/dashboard', ctrl.dashboard);
router.get('/catalogos', ctrl.listarCatalogos);

router.get('/cursos', ctrl.listarCursos);
router.post('/cursos', ctrl.crearCurso);
router.put('/cursos/:id', ctrl.actualizarCurso);
router.patch('/cursos/:id/estado', ctrl.estadoCurso);

router.get('/materias', ctrl.listarMaterias);
router.post('/materias', ctrl.crearMateria);
router.put('/materias/:id', ctrl.actualizarMateria);
router.patch('/materias/:id/estado', ctrl.estadoMateria);
router.delete('/materias/:id', ctrl.eliminarMateria);

router.get('/usuarios', ctrl.listarUsuariosGlobal);
router.put('/usuarios/:id', ctrl.actualizarUsuario);
router.post('/usuarios', ctrl.crearUsuario);
router.post('/profesores/:id/asignaciones', ctrl.asignarProfesorAdmin);
router.delete('/profesores/:id/asignaciones', ctrl.quitarAsignacionProfesorAdmin);
router.patch('/usuarios/:tipo/:id/estado', ctrl.actualizarEstadoCuenta);
router.post('/usuarios/:id/restablecer-contrasena', ctrl.restablecerContrasena);

router.get('/auditoria', ctrl.listarAuditoria);

module.exports = router;

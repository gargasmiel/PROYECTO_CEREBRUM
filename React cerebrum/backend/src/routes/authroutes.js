const express = require('express');
const router = express.Router();
const {
  cursosPublicos,
  registroEstudiante,
  login,
  perfil,
  actualizarPerfil,
} = require('../controllers/authcontroller');
const verificarToken = require('../middlewares/verificarToken');

router.get('/cursos', cursosPublicos);
router.post('/registro', registroEstudiante);
router.post('/login', login);
router.get('/perfil', verificarToken, perfil);
router.put('/perfil', verificarToken, actualizarPerfil);

module.exports = router;

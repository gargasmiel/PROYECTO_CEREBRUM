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

<<<<<<< HEAD
const { login, perfil } = require('../controllers/authcontroller');
const verificartoken = require('../middlewares/verificarToken');
router.post('/login', login );
router.get('/perfil', verificartoken, perfil);
=======
>>>>>>> 758b0fd877cbe4a710b4b448799d397ab7ec41ce
module.exports = router;

const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ mensaje: 'No se envió un token de autenticación.' });
  }

  const [scheme, token, ...extraParts] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({ mensaje: 'Formato de token inválido.' });
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET || 'cerebrum_jwt_secret_v3_2026');
    req.usuario = datos;
    return next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado.' });
  }
}

module.exports = verificarToken;

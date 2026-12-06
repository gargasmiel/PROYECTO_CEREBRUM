const jwt = require('jsonwebtoken');
const path = require('path');
const pool = require('../config/db');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

async function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ mensaje: 'No se envió un token de autenticación.' });
  }

  const [scheme, token, ...extraParts] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({ mensaje: 'Formato de token inválido.' });
  }

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET || 'cerebrum_jwt_secret_v3_2026');
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado.' });
  }

  try {
    // Revalida contra la BD: cuenta activa, no bloqueada y token_version vigente.
    // Así un reseteo de contraseña o una desactivación cortan las sesiones abiertas.
    const [rows] = await pool.query(
      'SELECT rol, activo, bloqueado, token_version FROM usuario WHERE id_usuario = ? LIMIT 1',
      [datos.id]
    );
    const u = rows[0];
    if (!u || Number(u.activo) === 0 || Number(u.bloqueado) === 1) {
      return res.status(401).json({ mensaje: 'Sesión no válida. Inicia sesión nuevamente.' });
    }
    if (Number(u.token_version) !== Number(datos.tv ?? 0)) {
      return res.status(401).json({ mensaje: 'Tu sesión fue cerrada por seguridad. Inicia sesión nuevamente.' });
    }
    // El rol se toma de la BD (no del token) para que un cambio de rol aplique de inmediato.
    req.usuario = { ...datos, rol: u.rol };
    return next();
  } catch (error) {
    console.error('Error validando sesión:', error);
    return res.status(500).json({ mensaje: 'Error al validar la sesión.' });
  }
}

module.exports = verificarToken;

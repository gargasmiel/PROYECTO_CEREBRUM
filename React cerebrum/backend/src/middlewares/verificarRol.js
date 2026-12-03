function requerirRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tienes permisos para acceder a este módulo.',
      });
    }
    return next();
  };
}

module.exports = requerirRol;


USE `cerebrum`;
SET NAMES utf8mb4;

-- Usuarios con cuenta activa y correo verificado
SELECT
  id_usuario,
  CONCAT(primer_nombre, ' ', primer_apellido) AS nombre_completo,
  correo,
  rol,
  correo_verificado,
  bloqueado
FROM usuario
WHERE activo = 1
  AND correo_verificado = 1
ORDER BY FIELD(rol, 'admin', 'academia', 'profesor', 'estudiante'), primer_apellido ASC;

SELECT
  u.id_usuario,
  CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS estudiante,
  a.nombre AS academia,
  m.id_matricula,
  m.estado AS estado_matricula,
  mat.nombre AS materia,
  mm.avance_porcentaje
FROM usuario u
INNER JOIN estudiante e ON e.id_usuario = u.id_usuario
INNER JOIN academia a ON a.id_academia = e.id_academia
INNER JOIN matricula m ON m.id_estudiante = e.id_estudiante AND m.id_academia = a.id_academia
INNER JOIN matricula_materia mm ON mm.id_matricula = m.id_matricula
INNER JOIN materia mat ON mat.id_materia = mm.id_materia
WHERE u.activo = 1
  AND m.activo = 1
  AND mm.activo = 1
ORDER BY estudiante ASC, mat.id_materia ASC;

-- Comparar estudiantes independientes e institucionales
SELECT
  e.id_estudiante,
  CONCAT(u.primer_nombre, ' ', u.primer_apellido) AS estudiante,
  COALESCE(a.nombre, 'Independiente (sin academia)') AS modalidad,
  e.creditos_disponibles,
  e.perlas_disponibles,
  COUNT(mc.id_movimiento_credito) AS total_movimientos_credito
FROM estudiante e
INNER JOIN usuario u ON u.id_usuario = e.id_usuario
LEFT JOIN academia a ON a.id_academia = e.id_academia
LEFT JOIN movimiento_credito mc ON mc.id_estudiante = e.id_estudiante
WHERE e.activo = 1
GROUP BY e.id_estudiante, estudiante, modalidad, e.creditos_disponibles, e.perlas_disponibles
ORDER BY e.id_estudiante ASC;

SELECT
  mat.id_materia,
  mat.nombre AS materia,
  CASE WHEN mat.id_academia IS NULL THEN 'Global Base' ELSE 'Institucional' END AS alcance,
  COUNT(DISTINCT t.id_tema) AS total_temas,
  COUNT(DISTINCT s.id_subtema) AS total_subtemas,
  COUNT(DISTINCT n.id_nivel) AS total_niveles
FROM materia mat
LEFT JOIN tema t ON t.id_materia = mat.id_materia AND t.activo = 1
LEFT JOIN subtema s ON s.id_tema = t.id_tema AND s.activo = 1
LEFT JOIN nivel n ON n.id_subtema = s.id_subtema AND n.activo = 1
WHERE mat.activo = 1
GROUP BY mat.id_materia, mat.nombre, alcance
ORDER BY mat.id_materia ASC;

SELECT
  n.id_nivel,
  n.nombre_nivel,
  p.bloque_pool,
  COUNT(p.id_pregunta) AS preguntas_aprobadas
FROM nivel n
INNER JOIN pregunta p ON p.id_nivel = n.id_nivel
WHERE n.activo = 1
  AND p.activo = 1
  AND p.estado_aprobacion = 'aprobado'
GROUP BY n.id_nivel, n.nombre_nivel, p.bloque_pool
HAVING COUNT(p.id_pregunta) = 10
ORDER BY n.id_nivel ASC, p.bloque_pool ASC;

SELECT
  n.id_nivel,
  n.nombre_nivel,
  SUM(CASE WHEN p.dificultad = 'facil' THEN 1 ELSE 0 END) AS faciles,
  SUM(CASE WHEN p.dificultad = 'medio' THEN 1 ELSE 0 END) AS medias,
  SUM(CASE WHEN p.dificultad = 'dificil' THEN 1 ELSE 0 END) AS dificiles,
  COUNT(p.id_pregunta) AS total_pool
FROM nivel n
INNER JOIN pregunta p ON p.id_nivel = n.id_nivel
WHERE p.activo = 1
  AND p.estado_aprobacion = 'aprobado'
GROUP BY n.id_nivel, n.nombre_nivel;

SELECT
  pd.area,
  COUNT(DISTINCT pd.id_pregunta_diag) AS total_preguntas,
  COUNT(od.id_opcion_diag) AS total_opciones,
  SUM(od.es_correcta) AS total_opciones_correctas
FROM pregunta_diagnostica pd
INNER JOIN opcion_diagnostica od ON od.id_pregunta_diag = pd.id_pregunta_diag
WHERE pd.activo = 1
  AND od.activo = 1
GROUP BY pd.area
ORDER BY FIELD(pd.area, 'Matematicas', 'Ciencias Sociales', 'Biologia', 'Lectura Critica');

-- Materias con temas aprobados y recursos disponibles
SELECT
  m.id_materia,
  m.nombre AS materia,
  (
    SELECT COUNT(*)
    FROM tema t
    WHERE t.id_materia = m.id_materia
      AND t.estado_aprobacion = 'aprobado'
      AND t.activo = 1
  ) AS temas_aprobados,
  (
    SELECT COUNT(*)
    FROM biblioteca_recurso br
    WHERE br.id_materia = m.id_materia
      AND br.activo = 1
  ) AS recursos_biblioteca
FROM materia m
WHERE m.activo = 1
ORDER BY m.id_materia ASC;

SELECT
  e.id_estudiante,
  u.correo,
  e.creditos_disponibles
FROM estudiante e
INNER JOIN usuario u ON u.id_usuario = e.id_usuario
WHERE e.id_estudiante IN (
  SELECT mc.id_estudiante
  FROM movimiento_credito mc
  WHERE mc.tipo = 'abono_verificacion'
    AND mc.cantidad = 20
);

SELECT
  a.id_academia,
  a.nombre,
  a.nit
FROM academia a
WHERE a.activo = 1
  AND EXISTS (
    SELECT 1
    FROM licencia_academia la
    INNER JOIN pago pg ON pg.id_licencia = la.id_licencia
    WHERE la.id_academia = a.id_academia
      AND la.estado = 'activa'
      AND la.activo = 1
      AND pg.estado = 'aprobado'
  );

SELECT
  p.id_plan,
  p.nombre,
  p.tipo,
  p.precio,
  resumen.precio_promedio_pagos
FROM plan p
INNER JOIN (
  SELECT ROUND(AVG(precio), 2) AS precio_promedio_pagos
  FROM plan
  WHERE precio > 0 AND activo = 1
) AS resumen ON p.precio >= resumen.precio_promedio_pagos
WHERE p.activo = 1
ORDER BY p.precio ASC;

-- Probar el cambio de saldo sin guardar el resultado
START TRANSACTION;
UPDATE estudiante
SET creditos_disponibles = creditos_disponibles + 5
WHERE id_estudiante = 1;

SELECT id_estudiante, creditos_disponibles AS saldo_simulado
FROM estudiante
WHERE id_estudiante = 1;
ROLLBACK;

SELECT
  u.id_usuario,
  u.correo,
  r.codigo AS rol_codigo,
  r.nombre AS rol_nombre,
  p.modulo,
  p.codigo AS permiso_codigo,
  p.nombre AS permiso_nombre
FROM usuario u
INNER JOIN rol r ON r.id_rol = u.id_rol
INNER JOIN rol_permiso rp ON rp.id_rol = r.id_rol AND rp.activo = 1
INNER JOIN permiso p ON p.id_permiso = rp.id_permiso AND p.activo = 1
WHERE u.activo = 1
  AND r.activo = 1
ORDER BY u.id_usuario ASC, p.id_permiso ASC;

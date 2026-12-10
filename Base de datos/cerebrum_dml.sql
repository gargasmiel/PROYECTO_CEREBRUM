
-- CEREBRUM — Sentencias DML (INSERT / SELECT / JOIN / subconsultas /
--                 UPDATE / DELETE / transacciones) + evidencias de seguridad
--

-- ORDEN DE EJECUCION
--   1) backend/database/Cerebrum.sql        (esquema)
--   2) ceredt_migrado.sql                   (usuarios, cursos, materias, temas...)
--   3) cerebrum_ddl_ajustado.sql            (UNIQUE / CHECK / indices extra)
--   4) este archivo--
-- ============================================================================
USE `cerebrum`;
SET NAMES utf8mb4;

-- 
-- PARTE 1. INSERT — datos de prueba complementarios

PARTE 1. INSERT — datos de prueba complementarios
-- 

-- 1.1 Preguntas de diagnostico del curso 6 (el backend pide 15: uso='diagnostico')
--     Materias: 1 Matematicas (4), 2 Sociales (4), 3 Biologia (4), 4 Lectura (3)
INSERT INTO `pregunta`
 (`id_pregunta`,`id_curso`,`id_materia`,`id_tema`,`id_subtema`,`uso`,`bloque_pool`,
  `enunciado`,`opcion_a`,`opcion_b`,`opcion_c`,`opcion_d`,`respuesta_correcta`,`explicacion`,`creado_por`,`activo`)
VALUES
(13, 6, 1, NULL, NULL, 'diagnostico', 1, '¿Cual es el resultado de 7 x 8?', '54', '56', '64', '48', 'B', '7 x 8 = 56.', 20, 1),
(14, 6, 1, NULL, NULL, 'diagnostico', 1, '¿Cual es el 50% de 80?', '20', '30', '40', '50', 'C', 'La mitad de 80 es 40.', 20, 1),
(15, 6, 1, NULL, NULL, 'diagnostico', 1, '¿Que fraccion es equivalente a 1/2?', '2/3', '2/4', '3/5', '1/3', 'B', 'Al multiplicar numerador y denominador por 2 se obtiene 2/4.', 20, 1),
(16, 6, 1, NULL, NULL, 'diagnostico', 1, '¿Cuanto es -3 + 8?', '-11', '-5', '5', '11', 'C', 'Se resta 3 de 8 y el resultado es positivo: 5.', 20, 1),
(17, 6, 2, NULL, NULL, 'diagnostico', 1, '¿Cual es la capital de Colombia?', 'Medellin', 'Bogota', 'Cali', 'Cartagena', 'B', 'Bogota es la capital del pais.', 21, 1),
(18, 6, 2, NULL, NULL, 'diagnostico', 1, '¿Que mecanismo permite elegir a los gobernantes?', 'El voto', 'El impuesto', 'La licencia', 'El pasaporte', 'A', 'El voto es el mecanismo basico de la democracia representativa.', 21, 1),
(19, 6, 2, NULL, NULL, 'diagnostico', 1, '¿Que sistema montañoso se divide en tres ramales en Colombia?', 'Los Andes', 'La Sierra Nevada', 'Los Alpes', 'El Himalaya', 'A', 'Los Andes se dividen en cordillera Occidental, Central y Oriental.', 21, 1),
(20, 6, 2, NULL, NULL, 'diagnostico', 1, '¿Que oceano limita con Colombia por el occidente?', 'Atlantico', 'Pacifico', 'Indico', 'Artico', 'B', 'La costa occidental colombiana da al oceano Pacifico.', 21, 1),
(21, 6, 3, NULL, NULL, 'diagnostico', 1, '¿Que organelo produce energia en la celula?', 'Nucleo', 'Mitocondria', 'Ribosoma', 'Vacuola', 'B', 'La mitocondria genera ATP.', 22, 1),
(22, 6, 3, NULL, NULL, 'diagnostico', 1, '¿Que gas absorben las plantas en la fotosintesis?', 'Oxigeno', 'Nitrogeno', 'Dioxido de carbono', 'Hidrogeno', 'C', 'Las plantas toman CO2 y liberan oxigeno.', 22, 1),
(23, 6, 3, NULL, NULL, 'diagnostico', 1, '¿Donde ocurre el intercambio de gases en los pulmones?', 'Los alveolos', 'El estomago', 'El higado', 'El corazon', 'A', 'En los alveolos el oxigeno pasa a la sangre.', 22, 1),
(24, 6, 3, NULL, NULL, 'diagnostico', 1, '¿Como se llama el proceso de descomponer los alimentos?', 'Digestion', 'Circulacion', 'Excrecion', 'Respiracion', 'A', 'La digestion transforma los alimentos en nutrientes.', 22, 1),
(25, 6, 4, NULL, NULL, 'diagnostico', 1, '¿Cual es la funcion de un titulo en un texto?', 'Anticipar el tema del texto', 'Reemplazar el contenido', 'Decorar la pagina', 'Confundir al lector', 'A', 'El titulo anticipa de que trata el texto.', 23, 1),
(26, 6, 4, NULL, NULL, 'diagnostico', 1, '¿Que tipo de texto cuenta una historia?', 'Narrativo', 'Instructivo', 'Publicitario', 'Cientifico', 'A', 'El texto narrativo relata hechos y personajes.', 23, 1),
(27, 6, 4, NULL, NULL, 'diagnostico', 1, '¿Que es un sinonimo?', 'Palabra de significado parecido', 'Palabra opuesta', 'Palabra mal escrita', 'Palabra extranjera', 'A', 'Los sinonimos comparten o se acercan en significado.', 23, 1);

-- 1.2 Preguntas de evaluacion final del tema 1 (Numeros naturales)
INSERT INTO `pregunta`
 (`id_pregunta`,`id_curso`,`id_materia`,`id_tema`,`id_subtema`,`uso`,`bloque_pool`,
  `enunciado`,`opcion_a`,`opcion_b`,`opcion_c`,`opcion_d`,`respuesta_correcta`,`explicacion`,`creado_por`,`activo`)
VALUES
(28, 6, 1, 1, NULL, 'evaluacion_tema', 1, '¿Cual es el sucesor de 999?', '998', '1000', '1001', '1100', 'B', 'El sucesor se obtiene sumando 1.', 20, 1),
(29, 6, 1, 1, NULL, 'evaluacion_tema', 1, '¿Cual de estos numeros es natural?', '-4', '0.5', '12', '-1/2', 'C', '12 pertenece a los naturales.', 20, 1);

-- 1.3 Resultado del diagnostico para tres matriculas (JSON valido: chk_matricula_json_diag)
UPDATE `matricula`
SET `diagnostico_puntaje` = 80.00,
    `diagnostico_json` = JSON_OBJECT('aciertos_totales', 12, 'total_preguntas', 15, 'puntaje_global', 80.00, 'fecha_realizacion', '2026-01-11 10:00:00')
WHERE `id_matricula` = 1;

UPDATE `matricula`
SET `diagnostico_puntaje` = 66.67,
    `diagnostico_json` = JSON_OBJECT('aciertos_totales', 10, 'total_preguntas', 15, 'puntaje_global', 66.67, 'fecha_realizacion', '2026-01-13 09:30:00')
WHERE `id_matricula` = 2;

UPDATE `matricula`
SET `diagnostico_puntaje` = 93.33,
    `diagnostico_json` = JSON_OBJECT('aciertos_totales', 14, 'total_preguntas', 15, 'puntaje_global', 93.33, 'fecha_realizacion', '2026-01-16 11:15:00')
WHERE `id_matricula` = 3;

-- 1.4 progreso_tema: INSERT ... SELECT (replica inicializarProgresoMatricula del backend):
--     desbloquea el primer tema de cada materia para toda matricula activa.
INSERT IGNORE INTO `progreso_tema` (`id_matricula`, `id_tema`, `tema_visto_biblioteca`, `desbloqueado`, `notas_subtemas_json`)
SELECT m.id_matricula, t.id_tema, 0, 1, '[]'
FROM `matricula` m
INNER JOIN `tema` t ON t.id_curso = m.id_curso AND t.activo = 1
INNER JOIN (
  SELECT id_curso, id_materia, MIN(orden) AS min_orden
  FROM `tema`
  WHERE activo = 1
  GROUP BY id_curso, id_materia
) primero ON primero.id_curso = t.id_curso AND primero.id_materia = t.id_materia AND primero.min_orden = t.orden
WHERE m.activo = 1 AND m.estado = 'activa';

-- 1.5 progreso_tema: avance de tres estudiantes (UPSERT)
INSERT INTO `progreso_tema`
 (`id_matricula`,`id_tema`,`tema_visto_biblioteca`,`fecha_visto_biblioteca`,`desbloqueado`,`subtemas_completados`,
  `evaluacion_aprobada`,`num_intentos_eval`,`nota_evaluacion`,`nota_tema`,`notas_subtemas_json`,`perlas_tema_otorgadas`)
VALUES
(1, 1, 1, '2026-01-12 15:00:00', 1, 1, 1, 1, 5.00, 5.00, '[{"id_subtema":1,"nota":5.0,"aprobado":true}]', 1),
(1, 2, 0, NULL,                  1, 0, 0, 0, 0.00, 0.00, '[]', 0),
(2, 1, 1, '2026-01-14 10:20:00', 1, 1, 0, 0, 0.00, 5.00, '[{"id_subtema":1,"nota":5.0,"aprobado":true}]', 0),
(3, 1, 1, '2026-01-16 18:05:00', 1, 1, 0, 1, 2.50, 3.75, '[{"id_subtema":1,"nota":5.0,"aprobado":true}]', 0)
ON DUPLICATE KEY UPDATE
  `tema_visto_biblioteca` = VALUES(`tema_visto_biblioteca`),
  `fecha_visto_biblioteca` = VALUES(`fecha_visto_biblioteca`),
  `desbloqueado` = VALUES(`desbloqueado`),
  `subtemas_completados` = VALUES(`subtemas_completados`),
  `evaluacion_aprobada` = VALUES(`evaluacion_aprobada`),
  `num_intentos_eval` = VALUES(`num_intentos_eval`),
  `nota_evaluacion` = VALUES(`nota_evaluacion`),
  `nota_tema` = VALUES(`nota_tema`),
  `notas_subtemas_json` = VALUES(`notas_subtemas_json`),
  `perlas_tema_otorgadas` = VALUES(`perlas_tema_otorgadas`);

-- 1.6 evaluacion (regla del backend: nota = porcentaje / 20 ; aprobado si porcentaje >= 80)
INSERT INTO `evaluacion`
 (`id_matricula`,`id_tema`,`id_subtema`,`tipo`,`num_intento`,`bloque_usado`,`aciertos`,`total_preguntas`,
  `porcentaje`,`nota`,`aprobado`,`perlas_ganadas`,`tiempo_estudio_seg`,`respuestas_json`,`fecha_realizacion`)
VALUES
(1, 1, 1,    'subtema',         1, 1, 2, 2, 100.00, 5.00, 1, 10, 95,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',1,'seleccionada','B','correcta','B','es_correcta',TRUE),
             JSON_OBJECT('id_pregunta',2,'seleccionada','B','correcta','B','es_correcta',TRUE)), '2026-01-12 15:30:00'),
(1, 1, NULL, 'evaluacion_tema', 1, 1, 2, 2, 100.00, 5.00, 1, 25, 120,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',28,'seleccionada','B','correcta','B','es_correcta',TRUE),
             JSON_OBJECT('id_pregunta',29,'seleccionada','C','correcta','C','es_correcta',TRUE)), '2026-01-13 16:00:00'),
(2, 1, 1,    'subtema',         1, 1, 1, 2,  50.00, 2.50, 0,  0, 80,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',1,'seleccionada','A','correcta','B','es_correcta',FALSE),
             JSON_OBJECT('id_pregunta',2,'seleccionada','B','correcta','B','es_correcta',TRUE)), '2026-01-14 10:00:00'),
(2, 1, 1,    'subtema',         2, 1, 2, 2, 100.00, 5.00, 1, 10, 70,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',1,'seleccionada','B','correcta','B','es_correcta',TRUE),
             JSON_OBJECT('id_pregunta',2,'seleccionada','B','correcta','B','es_correcta',TRUE)), '2026-01-14 10:25:00'),
(3, 1, 1,    'subtema',         1, 1, 2, 2, 100.00, 5.00, 1, 10, 60,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',1,'seleccionada','B','correcta','B','es_correcta',TRUE),
             JSON_OBJECT('id_pregunta',2,'seleccionada','B','correcta','B','es_correcta',TRUE)), '2026-01-16 18:10:00'),
(3, 1, NULL, 'evaluacion_tema', 1, 1, 1, 2,  50.00, 2.50, 0,  0, 100,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',28,'seleccionada','A','correcta','B','es_correcta',FALSE),
             JSON_OBJECT('id_pregunta',29,'seleccionada','C','correcta','C','es_correcta',TRUE)), '2026-01-17 09:00:00'),
(3, 16, 16,  'subtema',         1, 1, 2, 2, 100.00, 5.00, 1, 10, 85,
  JSON_ARRAY(JSON_OBJECT('id_pregunta',5,'seleccionada','B','correcta','B','es_correcta',TRUE),
             JSON_OBJECT('id_pregunta',6,'seleccionada','A','correcta','A','es_correcta',TRUE)), '2026-01-18 14:00:00');

-- 1.7 auditoria_admin (acciones que registra adminController)
INSERT INTO `auditoria_admin` (`id_admin`,`accion`,`id_objetivo`,`detalle`,`ip`)
VALUES
(27, 'reset_contrasena', 4, 'Reseteo de estudiante4@cerebrum.com (estudiante)', '127.0.0.1'),
(27, 'estado_cuenta',    9, '{"activo":0,"bloqueado":1}', '127.0.0.1');

COMMIT;

--
-- PARTE 2. SELECT con JOIN (INNER, LEFT, multiples tablas, agregaciones)
-

-- 2.1 Usuarios activos ordenados por rol
SELECT id_usuario,
       CONCAT_WS(' ', primer_nombre, primer_apellido) AS nombre_completo,
       correo, rol, bloqueado, ultimo_acceso
FROM `usuario`
WHERE activo = 1
ORDER BY FIELD(rol, 'admin', 'academia', 'profesor', 'estudiante'), primer_apellido ASC;

-- 2.2 Resumen de cuentas por rol (GROUP BY + SUM)
SELECT rol, COUNT(*) AS total, SUM(activo) AS activos, SUM(bloqueado) AS bloqueados
FROM `usuario`
GROUP BY rol
ORDER BY FIELD(rol, 'admin', 'academia', 'profesor', 'estudiante');

-- 2.3 Estudiantes con su matricula y curso (INNER JOIN x3)
SELECT u.id_usuario,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       c.nombre AS curso, m.anio_lectivo, m.estado AS estado_matricula,
       m.nota_curso, m.diagnostico_puntaje
FROM `usuario` u
INNER JOIN `matricula` m ON m.id_estudiante = u.id_usuario
INNER JOIN `curso` c     ON c.id_curso = m.id_curso
WHERE u.rol = 'estudiante' AND u.activo = 1 AND m.activo = 1
ORDER BY c.numero_grado, estudiante;

-- 2.4 Avance por estudiante y materia (5 tablas, LEFT JOIN a progreso_tema)
SELECT u.id_usuario,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       mat.nombre AS materia,
       COUNT(t.id_tema) AS total_temas,
       COALESCE(SUM(pt.evaluacion_aprobada), 0) AS temas_aprobados,
       ROUND(COALESCE(SUM(pt.evaluacion_aprobada), 0) / COUNT(t.id_tema) * 100, 2) AS avance_pct
FROM `usuario` u
INNER JOIN `matricula` m ON m.id_estudiante = u.id_usuario AND m.activo = 1 AND m.estado = 'activa'
INNER JOIN `tema` t      ON t.id_curso = m.id_curso AND t.activo = 1
INNER JOIN `materia` mat ON mat.id_materia = t.id_materia
LEFT JOIN `progreso_tema` pt ON pt.id_matricula = m.id_matricula AND pt.id_tema = t.id_tema
WHERE u.rol = 'estudiante'
GROUP BY u.id_usuario, u.primer_nombre, u.primer_apellido, mat.id_materia, mat.nombre
ORDER BY u.id_usuario, mat.id_materia;

-- 2.5 Profesores y sus asignaciones; LEFT JOIN conserva a los que no tienen ninguna
SELECT u.id_usuario,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS profesor,
       c.nombre AS curso, mat.nombre AS materia, pm.fecha_asignacion
FROM `usuario` u
LEFT JOIN `profesor_materia` pm ON pm.id_profesor = u.id_usuario
LEFT JOIN `curso` c             ON c.id_curso = pm.id_curso
LEFT JOIN `materia` mat         ON mat.id_materia = pm.id_materia
WHERE u.rol = 'profesor' AND u.activo = 1
ORDER BY u.id_usuario, mat.id_materia;

-- 2.6 Estructura curricular por materia (COUNT DISTINCT sobre LEFT JOIN multiples)
SELECT mat.id_materia, mat.nombre AS materia,
       COUNT(DISTINCT t.id_tema)       AS temas,
       COUNT(DISTINCT s.id_subtema)    AS subtemas,
       COUNT(DISTINCT b.id_biblioteca) AS recursos_biblioteca,
       COUNT(DISTINCT p.id_pregunta)   AS preguntas
FROM `materia` mat
LEFT JOIN `tema` t      ON t.id_materia = mat.id_materia AND t.activo = 1
LEFT JOIN `subtema` s   ON s.id_tema = t.id_tema AND s.activo = 1
LEFT JOIN `biblioteca` b ON b.id_tema = t.id_tema AND b.activo = 1
LEFT JOIN `pregunta` p  ON p.id_materia = mat.id_materia AND p.activo = 1
WHERE mat.activo = 1
GROUP BY mat.id_materia, mat.nombre
ORDER BY mat.id_materia;

-- 2.7 Banco de preguntas por materia y uso (GROUP BY + HAVING)
SELECT mat.nombre AS materia, p.uso, COUNT(*) AS total_preguntas,
       SUM(p.respuesta_correcta = 'A') AS clave_a,
       SUM(p.respuesta_correcta = 'B') AS clave_b,
       SUM(p.respuesta_correcta = 'C') AS clave_c,
       SUM(p.respuesta_correcta = 'D') AS clave_d
FROM `pregunta` p
INNER JOIN `materia` mat ON mat.id_materia = p.id_materia
WHERE p.activo = 1
GROUP BY mat.id_materia, mat.nombre, p.uso
HAVING COUNT(*) >= 2
ORDER BY mat.id_materia, p.uso;

-- 2.8 ¿El diagnostico de cada curso tiene las 15 preguntas que exige el backend?
SELECT c.nombre AS curso, COUNT(p.id_pregunta) AS preguntas_diagnostico,
       CASE WHEN COUNT(p.id_pregunta) >= 15 THEN 'Completo' ELSE 'Incompleto' END AS estado
FROM `curso` c
LEFT JOIN `pregunta` p ON p.id_curso = c.id_curso AND p.uso = 'diagnostico' AND p.activo = 1
WHERE c.activo = 1
GROUP BY c.id_curso, c.nombre, c.numero_grado
ORDER BY c.numero_grado;

-- 2.9 Ranking de perlas (funcion de ventana RANK + JSON_LENGTH sobre logros_json)
SELECT RANK() OVER (ORDER BY u.perlas_disponibles DESC) AS puesto,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       u.perlas_disponibles, u.racha_actual,
       COALESCE(JSON_LENGTH(u.logros_json), 0) AS logros
FROM `usuario` u
WHERE u.rol = 'estudiante' AND u.activo = 1
ORDER BY puesto, estudiante;

-- 2.10 Historial de evaluaciones (6 tablas)
SELECT e.id_evaluacion,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       mat.nombre AS materia, t.nombre_tema, s.nombre_subtema,
       e.tipo, e.num_intento, e.aciertos, e.total_preguntas, e.porcentaje, e.nota,
       IF(e.aprobado = 1, 'Aprobado', 'No aprobado') AS resultado, e.fecha_realizacion
FROM `evaluacion` e
INNER JOIN `matricula` m ON m.id_matricula = e.id_matricula
INNER JOIN `usuario` u   ON u.id_usuario = m.id_estudiante
INNER JOIN `tema` t      ON t.id_tema = e.id_tema
INNER JOIN `materia` mat ON mat.id_materia = t.id_materia
LEFT JOIN `subtema` s    ON s.id_subtema = e.id_subtema
ORDER BY e.fecha_realizacion, e.id_evaluacion;

-- 2.11 Rendimiento por materia: promedio, intentos y tasa de aprobacion
SELECT mat.nombre AS materia,
       COUNT(*) AS intentos,
       ROUND(AVG(e.nota), 2) AS nota_promedio,
       MAX(e.nota) AS nota_maxima,
       ROUND(SUM(e.aprobado) / COUNT(*) * 100, 1) AS tasa_aprobacion_pct,
       SUM(e.perlas_ganadas) AS perlas_otorgadas
FROM `evaluacion` e
INNER JOIN `tema` t      ON t.id_tema = e.id_tema
INNER JOIN `materia` mat ON mat.id_materia = t.id_materia
GROUP BY mat.id_materia, mat.nombre
ORDER BY nota_promedio DESC;

-- 2.12 Expandir el JSON matricula.notas_materias_json con JSON_TABLE
SELECT m.id_matricula,
       CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       mat.nombre AS materia, jt.nota, jt.avance
FROM `matricula` m
INNER JOIN `usuario` u ON u.id_usuario = m.id_estudiante
CROSS JOIN JSON_TABLE(
  m.notas_materias_json, '$[*]'
  COLUMNS (
    id_materia SMALLINT UNSIGNED PATH '$.id_materia',
    nota       DECIMAL(3,2)      PATH '$.nota',
    avance     TINYINT UNSIGNED  PATH '$.avance'
  )
) AS jt
INNER JOIN `materia` mat ON mat.id_materia = jt.id_materia
WHERE m.notas_materias_json IS NOT NULL
ORDER BY m.id_matricula, mat.id_materia;

-- 
-- PARTE 3. SUBCONSULTAS


-- 3.1 Escalares en el SELECT: temas activos, recursos y preguntas por materia
SELECT m.id_materia, m.nombre AS materia,
       (SELECT COUNT(*) FROM `tema` t WHERE t.id_materia = m.id_materia AND t.activo = 1) AS temas_activos,
       (SELECT COUNT(*) FROM `biblioteca` b INNER JOIN `tema` t ON t.id_tema = b.id_tema
         WHERE t.id_materia = m.id_materia AND b.activo = 1) AS recursos_biblioteca,
       (SELECT COUNT(*) FROM `pregunta` p WHERE p.id_materia = m.id_materia AND p.activo = 1) AS preguntas_activas
FROM `materia` m
WHERE m.activo = 1
ORDER BY m.id_materia;

-- 3.2 IN: estudiantes con al menos una evaluacion aprobada
SELECT u.id_usuario, u.correo, u.perlas_disponibles
FROM `usuario` u
WHERE u.id_usuario IN (
  SELECT m.id_estudiante
  FROM `matricula` m
  INNER JOIN `evaluacion` e ON e.id_matricula = m.id_matricula
  WHERE e.aprobado = 1
)
ORDER BY u.id_usuario;

-- 3.3 NOT EXISTS: estudiantes activos que aun no han presentado ninguna evaluacion
SELECT u.id_usuario, CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante, u.correo
FROM `usuario` u
WHERE u.rol = 'estudiante' AND u.activo = 1
  AND NOT EXISTS (
    SELECT 1
    FROM `matricula` m
    INNER JOIN `evaluacion` e ON e.id_matricula = m.id_matricula
    WHERE m.id_estudiante = u.id_usuario
  )
ORDER BY u.id_usuario;

-- 3.4 EXISTS: profesores con asignacion vigente que ya publicaron recursos en la biblioteca
SELECT u.id_usuario, CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS profesor
FROM `usuario` u
WHERE u.rol = 'profesor'
  AND EXISTS (SELECT 1 FROM `profesor_materia` pm WHERE pm.id_profesor = u.id_usuario)
  AND EXISTS (SELECT 1 FROM `biblioteca` b WHERE b.creado_por = u.id_usuario AND b.activo = 1);

-- 3.5 Tabla derivada: estudiantes con nota_curso superior al promedio de su curso
SELECT CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante,
       c.nombre AS curso, m.nota_curso, prom.promedio_curso
FROM `matricula` m
INNER JOIN `usuario` u ON u.id_usuario = m.id_estudiante
INNER JOIN `curso` c   ON c.id_curso = m.id_curso
INNER JOIN (
  SELECT id_curso, ROUND(AVG(nota_curso), 2) AS promedio_curso
  FROM `matricula`
  WHERE activo = 1 AND nota_curso > 0
  GROUP BY id_curso
) prom ON prom.id_curso = m.id_curso
WHERE m.activo = 1 AND m.nota_curso > prom.promedio_curso
ORDER BY m.nota_curso DESC;

-- 3.6 Correlacionada: ultimo intento de cada matricula / tema / tipo / subtema
SELECT e.id_matricula, e.id_tema, e.id_subtema, e.tipo, e.num_intento, e.nota, e.aprobado
FROM `evaluacion` e
WHERE e.num_intento = (
  SELECT MAX(e2.num_intento)
  FROM `evaluacion` e2
  WHERE e2.id_matricula = e.id_matricula
    AND e2.id_tema = e.id_tema
    AND e2.tipo = e.tipo
    AND e2.id_subtema <=> e.id_subtema
)
ORDER BY e.id_matricula, e.id_tema, e.tipo;

-- 3.7 Escalar en WHERE: estudiantes con mas perlas que el promedio
SELECT u.id_usuario, CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) AS estudiante, u.perlas_disponibles,
       (SELECT ROUND(AVG(perlas_disponibles), 1) FROM `usuario` WHERE rol = 'estudiante' AND activo = 1) AS promedio_perlas
FROM `usuario` u
WHERE u.rol = 'estudiante' AND u.activo = 1
  AND u.perlas_disponibles > (SELECT AVG(perlas_disponibles) FROM `usuario` WHERE rol = 'estudiante' AND activo = 1)
ORDER BY u.perlas_disponibles DESC;

-
-- PARTE 4. UPDATE / DELETE y TRANSACCIONES (todo con ROLLBACK: no altera datos)
--   4A. UPDATE  (4.1 a 4.10)  -> 15 sentencias UPDATE (incluye 2 en 4.8 y 2 en 4.11)
--   4B. DELETE  (4.11 a 4.18) -> 11 sentencias DELETE (simple, con ORDER BY/LIMIT,
--                                con JOIN, con subconsulta IN / NOT EXISTS)
-- Cada bloque muestra el estado ANTES y DESPUES y termina en ROLLBACK.


-- MySQL Workbench activa el "safe update mode" (error 1175 si el WHERE no usa clave).
-- Se desactiva solo para esta parte y se restaura al final.
SET @safe_updates_previo = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;


-- 4A. UPDATE

-- 4.1 Otorgar perlas + registrar en el historial JSON (como otorgarPerlas() del backend)
--     OJO: MySQL evalua el SET de izquierda a derecha. Por eso el historial se asigna
--     ANTES de sumar las perlas: asi 'saldo' = saldo anterior + 10 (el saldo nuevo real).
START TRANSACTION;
UPDATE `usuario`
SET historial_perlas_json = JSON_ARRAY_INSERT(
      COALESCE(historial_perlas_json, '[]'), '$[0]',
      JSON_OBJECT('tipo', 'subtema_aprobado', 'cantidad', 10,
                  'saldo', perlas_disponibles + 10, 'fecha', CURDATE())),
    perlas_disponibles = perlas_disponibles + 10
WHERE id_usuario = 1 AND rol = 'estudiante';

SELECT id_usuario, perlas_disponibles AS saldo_simulado, historial_perlas_json
FROM `usuario` WHERE id_usuario = 1;
ROLLBACK;

SELECT id_usuario, perlas_disponibles AS saldo_real_tras_rollback FROM `usuario` WHERE id_usuario = 1;

-- 4.2 UPDATE multitabla (tabla derivada): nota_curso = promedio de nota_tema.
--     Solo cuenta temas ya evaluados (nota_tema > 0) para no castigar temas sin presentar.
START TRANSACTION;
UPDATE `matricula` m
INNER JOIN (
  SELECT id_matricula, ROUND(AVG(nota_tema), 2) AS promedio
  FROM `progreso_tema`
  WHERE nota_tema > 0
  GROUP BY id_matricula
) x ON x.id_matricula = m.id_matricula
SET m.nota_curso = x.promedio
WHERE m.activo = 1;

SELECT id_matricula, nota_curso AS nota_recalculada FROM `matricula` WHERE id_matricula IN (1, 2, 3);
ROLLBACK;

-- 4.3 UPDATE con CASE: recompensa de la evaluacion final segun la posicion del tema
START TRANSACTION;
UPDATE `tema`
SET perlas_evaluacion = CASE
      WHEN orden <= 2 THEN 25
      WHEN orden <= 5 THEN 30
      ELSE 40
    END
WHERE id_curso = 6 AND activo = 1;

SELECT id_tema, orden, nombre_tema, perlas_evaluacion
FROM `tema` WHERE id_curso = 6 AND id_materia = 1 ORDER BY orden;
ROLLBACK;

-- 4.4 UPDATE con subconsulta correlacionada: nota_curso = promedio real de las evaluaciones
START TRANSACTION;
UPDATE `matricula` m
SET m.nota_curso = (
      SELECT ROUND(AVG(e.nota), 2)
      FROM `evaluacion` e
      WHERE e.id_matricula = m.id_matricula)
WHERE EXISTS (SELECT 1 FROM `evaluacion` e2 WHERE e2.id_matricula = m.id_matricula);

SELECT id_matricula, nota_curso AS promedio_evaluaciones
FROM `matricula` WHERE id_matricula IN (1, 2, 3) ORDER BY id_matricula;
ROLLBACK;

-- 4.5 UPDATE masivo con condicion: promover matriculas con nota_curso >= 4.00
START TRANSACTION;
SELECT estado, COUNT(*) AS matriculas FROM `matricula` GROUP BY estado;

UPDATE `matricula`
SET estado = 'promovida'
WHERE estado = 'activa' AND activo = 1 AND anio_lectivo = 2026 AND nota_curso >= 4.00;

SELECT estado, COUNT(*) AS matriculas_despues FROM `matricula` GROUP BY estado;
ROLLBACK;

-- 4.6 UPDATE de racha diaria: suma 1 a quien aun no registra actividad hoy
START TRANSACTION;
UPDATE `usuario`
SET racha_actual = racha_actual + 1,
    ultima_actividad = CURDATE()
WHERE rol = 'estudiante' AND activo = 1
  AND (ultima_actividad IS NULL OR ultima_actividad < CURDATE());

SELECT id_usuario, racha_actual, ultima_actividad FROM `usuario` WHERE id_usuario IN (1, 2, 3);
ROLLBACK;

-- 4.7 Reseteo administrativo de clave: UPDATE + INSERT de auditoria en una transaccion.
--     (el backend ademas guarda un hash bcrypt temporal en contrasena_hash)
--     token_version + 1 invalida de inmediato todos los JWT abiertos de esa cuenta.
START TRANSACTION;
UPDATE `usuario`
SET debe_cambiar_contrasena = 1,
    token_version = token_version + 1,
    intentos_fallidos = 0,
    bloqueado = 0
WHERE id_usuario = 4 AND rol = 'estudiante';

INSERT INTO `auditoria_admin` (`id_admin`, `accion`, `id_objetivo`, `detalle`, `ip`)
VALUES (27, 'reset_contrasena', 4, 'Reseteo simulado de estudiante4@cerebrum.com', '127.0.0.1');

SELECT id_usuario, debe_cambiar_contrasena, token_version, intentos_fallidos, bloqueado
FROM `usuario` WHERE id_usuario = 4;
ROLLBACK;

-- 4.8 Control de acceso: bloqueo masivo por intentos fallidos y reactivacion de una cuenta
START TRANSACTION;
UPDATE `usuario`
SET bloqueado = 1
WHERE intentos_fallidos >= 1 AND bloqueado = 0 AND activo = 1;

UPDATE `usuario`
SET activo = 1, bloqueado = 0, intentos_fallidos = 0, token_version = token_version + 1
WHERE id_usuario = 9;

SELECT id_usuario, correo, intentos_fallidos, bloqueado, activo
FROM `usuario` WHERE intentos_fallidos > 0 OR id_usuario = 9 ORDER BY id_usuario;
ROLLBACK;

-- 4.9 UPDATE sobre JSON: agregar un logro sin duplicarlo (JSON_ARRAY_APPEND + JSON_SEARCH)
START TRANSACTION;
UPDATE `usuario`
SET logros_json = JSON_ARRAY_APPEND(COALESCE(logros_json, '[]'), '$', 'primer_subtema')
WHERE id_usuario IN (1, 2, 3)
  AND JSON_SEARCH(COALESCE(logros_json, '[]'), 'one', 'primer_subtema') IS NULL;

SELECT id_usuario, logros_json, JSON_LENGTH(logros_json) AS total_logros
FROM `usuario` WHERE id_usuario IN (1, 2, 3);
ROLLBACK;

-- 4.10 Reinicio de la evaluacion final por el profesor: UPDATE de progreso + DELETE del intento
START TRANSACTION;
UPDATE `progreso_tema`
SET evaluacion_aprobada = 0, num_intentos_eval = 0,
    nota_evaluacion = 0.00, nota_tema = 0.00, perlas_tema_otorgadas = 0
WHERE id_matricula = 3 AND id_tema = 1;

DELETE FROM `evaluacion`
WHERE id_matricula = 3 AND id_tema = 1 AND tipo = 'evaluacion_tema';

SELECT pt.id_matricula, pt.id_tema, pt.num_intentos_eval, pt.nota_evaluacion,
       (SELECT COUNT(*) FROM `evaluacion` e
         WHERE e.id_matricula = pt.id_matricula AND e.id_tema = pt.id_tema
           AND e.tipo = 'evaluacion_tema') AS intentos_registrados
FROM `progreso_tema` pt WHERE pt.id_matricula = 3 AND pt.id_tema = 1;
ROLLBACK;


-- 4B. INSERT / DELETE

-- 4.11 Ciclo INSERT -> UPDATE -> baja logica -> DELETE de una pregunta
START TRANSACTION;
INSERT INTO `pregunta`
 (`id_curso`,`id_materia`,`id_tema`,`id_subtema`,`uso`,`bloque_pool`,`enunciado`,
  `opcion_a`,`opcion_b`,`opcion_c`,`opcion_d`,`respuesta_correcta`,`explicacion`,`creado_por`)
VALUES (6, 1, 1, 1, 'subtema', 2, '¿Cuanto es 9 + 6?', '14', '15', '16', '17', 'B', '9 + 6 = 15.', 20);
SET @id_nueva = LAST_INSERT_ID();

UPDATE `pregunta` SET enunciado = '¿Cuanto es 9 + 7?', opcion_b = '15', opcion_c = '16', respuesta_correcta = 'C',
                      explicacion = '9 + 7 = 16.'
WHERE id_pregunta = @id_nueva;
UPDATE `pregunta` SET activo = 0 WHERE id_pregunta = @id_nueva;               -- baja logica
SELECT id_pregunta, enunciado, respuesta_correcta, activo FROM `pregunta` WHERE id_pregunta = @id_nueva;
DELETE FROM `pregunta` WHERE id_pregunta = @id_nueva AND activo = 0;           -- baja fisica
SELECT COUNT(*) AS filas_restantes FROM `pregunta` WHERE id_pregunta = @id_nueva;
ROLLBACK;

-- 4.12 DELETE con condicion: depurar intentos con menos del 60 % de aciertos
START TRANSACTION;
SELECT COUNT(*) AS intentos_bajos_antes FROM `evaluacion` WHERE aprobado = 0 AND porcentaje < 60;
DELETE FROM `evaluacion` WHERE aprobado = 0 AND porcentaje < 60;
SELECT COUNT(*) AS intentos_bajos_despues FROM `evaluacion` WHERE aprobado = 0 AND porcentaje < 60;
ROLLBACK;

-- 4.13 DELETE con ORDER BY ... LIMIT: eliminar solo el ultimo intento de una matricula
START TRANSACTION;
SELECT id_evaluacion, tipo, num_intento, fecha_realizacion
FROM `evaluacion` WHERE id_matricula = 3 ORDER BY fecha_realizacion;

DELETE FROM `evaluacion`
WHERE id_matricula = 3
ORDER BY fecha_realizacion DESC
LIMIT 1;

SELECT id_evaluacion, tipo, num_intento, fecha_realizacion
FROM `evaluacion` WHERE id_matricula = 3 ORDER BY fecha_realizacion;
ROLLBACK;

-- 4.14 Retiro de una matricula: UPDATE de estado + DELETE multitabla con JOIN
START TRANSACTION;
UPDATE `matricula` SET estado = 'retirada' WHERE id_matricula = 9;

SELECT COUNT(*) AS progresos_antes FROM `progreso_tema` WHERE id_matricula = 9;

DELETE pt
FROM `progreso_tema` pt
INNER JOIN `matricula` m ON m.id_matricula = pt.id_matricula
WHERE m.estado = 'retirada';

SELECT COUNT(*) AS progresos_despues FROM `progreso_tema` WHERE id_matricula = 9;
ROLLBACK;

-- 4.15 Baja fisica completa de una matricula: respeta el orden de las FK (ON DELETE RESTRICT)
--      hijos primero (evaluacion, progreso_tema) y al final matricula.
START TRANSACTION;
SELECT (SELECT COUNT(*) FROM `evaluacion`    WHERE id_matricula = 10) AS evaluaciones,
       (SELECT COUNT(*) FROM `progreso_tema` WHERE id_matricula = 10) AS progresos,
       (SELECT COUNT(*) FROM `matricula`     WHERE id_matricula = 10) AS matriculas;

DELETE FROM `evaluacion`    WHERE id_matricula = 10;
DELETE FROM `progreso_tema` WHERE id_matricula = 10;
DELETE FROM `matricula`     WHERE id_matricula = 10;

SELECT (SELECT COUNT(*) FROM `evaluacion`    WHERE id_matricula = 10) AS evaluaciones,
       (SELECT COUNT(*) FROM `progreso_tema` WHERE id_matricula = 10) AS progresos,
       (SELECT COUNT(*) FROM `matricula`     WHERE id_matricula = 10) AS matriculas;
ROLLBACK;

-- 4.16 UPDATE con JOIN (baja logica de los recursos de una materia) + DELETE de los inactivos
START TRANSACTION;
SELECT COUNT(*) AS recursos_activos_antes FROM `biblioteca` WHERE activo = 1;

UPDATE `biblioteca` b
INNER JOIN `tema` t ON t.id_tema = b.id_tema
SET b.activo = 0
WHERE t.id_materia = 4;

DELETE FROM `biblioteca` WHERE activo = 0;

SELECT COUNT(*) AS recursos_despues FROM `biblioteca`;
ROLLBACK;

-- 4.17 DELETE con NOT EXISTS: borrar un tema solo si no tiene subtemas ni recursos
START TRANSACTION;
INSERT INTO `tema` (`id_curso`,`id_materia`,`nombre_tema`,`descripcion`,`orden`,`creado_por`)
VALUES (6, 1, 'Tema temporal', 'Tema de prueba para el DELETE', 99, 20);
SET @id_tema_tmp = LAST_INSERT_ID();

DELETE t
FROM `tema` t
WHERE t.id_tema = @id_tema_tmp
  AND NOT EXISTS (SELECT 1 FROM `subtema`    s WHERE s.id_tema = t.id_tema)
  AND NOT EXISTS (SELECT 1 FROM `biblioteca` b WHERE b.id_tema = t.id_tema);

SELECT COUNT(*) AS tema_temporal_restante FROM `tema` WHERE id_tema = @id_tema_tmp;
ROLLBACK;

-- 4.18 DELETE con NOT EXISTS: limpiar estudiantes que nunca fueron matriculados
START TRANSACTION;
SELECT COUNT(*) AS estudiantes_antes FROM `usuario` WHERE rol = 'estudiante';

DELETE u
FROM `usuario` u
WHERE u.rol = 'estudiante'
  AND NOT EXISTS (SELECT 1 FROM `matricula` m WHERE m.id_estudiante = u.id_usuario);

SELECT COUNT(*) AS estudiantes_despues FROM `usuario` WHERE rol = 'estudiante';
ROLLBACK;

-- 4.19 Integridad referencial: las FK usan ON DELETE RESTRICT.
--      Descomentar para comprobar que NO se puede borrar una materia con temas:
-- DELETE FROM `materia` WHERE id_materia = 1;   -- ERROR 1451: foreign key constraint fails

SET SQL_SAFE_UPDATES = @safe_updates_previo;

-- PARTE 5. SEGURIDAD DE DATOS 

-- 5.1 Ninguna contrasena esta en texto plano: todas son bcrypt de 60 caracteres
SELECT COUNT(*) AS total_usuarios,
       SUM(LEFT(contrasena_hash, 4) IN ('$2a$', '$2b$', '$2y$')) AS con_formato_bcrypt,
       SUM(CHAR_LENGTH(contrasena_hash) = 60) AS longitud_60,
       SUM(LEFT(contrasena_hash, 4) NOT IN ('$2a$', '$2b$', '$2y$')) AS posibles_texto_plano
FROM `usuario`;

-- 5.2 Factor de costo de bcrypt (los 2 digitos tras el segundo $)
SELECT SUBSTRING(contrasena_hash, 5, 2) AS costo_bcrypt, COUNT(*) AS cuentas
FROM `usuario`
GROUP BY costo_bcrypt;

-- 5.3 Muestra enmascarada: nunca se imprime el hash completo
SELECT correo, rol, CONCAT(LEFT(contrasena_hash, 7), '***') AS hash_enmascarado
FROM `usuario`
ORDER BY id_usuario
LIMIT 5;

-- 5.4 Hash repetido entre cuentas. bcrypt agrega sal aleatoria, asi que dos usuarios con la
--     misma clave deberian tener hashes distintos. En los datos migrados salen repetidos porque
--     se uso un unico hash precalculado; las cuentas creadas por el backend si llevan sal propia.
SELECT LEFT(contrasena_hash, 12) AS inicio_hash, COUNT(*) AS cuentas_con_el_mismo_hash
FROM `usuario`
GROUP BY contrasena_hash
HAVING COUNT(*) > 1;

-- 5.5 Control de acceso: bloqueos, intentos fallidos y cambio de clave obligatorio
SELECT id_usuario, correo, rol, intentos_fallidos, bloqueado, activo,
       debe_cambiar_contrasena, token_version
FROM `usuario`
WHERE bloqueado = 1 OR intentos_fallidos > 0 OR debe_cambiar_contrasena = 1 OR activo = 0
ORDER BY id_usuario;

-- 5.6 Trazabilidad: acciones administrativas registradas
SELECT a.id_auditoria, a.accion, ad.correo AS administrador, ob.correo AS cuenta_afectada,
       a.detalle, a.ip, a.creado_en
FROM `auditoria_admin` a
INNER JOIN `usuario` ad ON ad.id_usuario = a.id_admin
LEFT JOIN `usuario` ob  ON ob.id_usuario = a.id_objetivo
ORDER BY a.id_auditoria DESC;

-- 5.7 Restricciones de integridad que protegen los datos (UNIQUE, CHECK, FK)
SELECT CONSTRAINT_TYPE, COUNT(*) AS cantidad
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'cerebrum'
GROUP BY CONSTRAINT_TYPE
ORDER BY CONSTRAINT_TYPE;

-- 5.8 Vista sin datos sensibles: para reportes no se expone contrasena_hash ni token_version
CREATE OR REPLACE VIEW `v_usuario_publico` AS
SELECT id_usuario, primer_nombre, primer_apellido, correo, rol, perlas_disponibles,
       racha_actual, activo, bloqueado, ultimo_acceso
FROM `usuario`;

SELECT * FROM `v_usuario_publico` WHERE rol = 'profesor';
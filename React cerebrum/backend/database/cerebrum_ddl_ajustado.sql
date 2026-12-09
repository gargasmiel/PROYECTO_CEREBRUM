-- ============================================================================
-- CEREBRUM — Script DDL (ALTER / CONSTRAINT / INDEX) ajustado al esquema v4.2
-- Base: Cerebrum.sql (tablas: usuario, curso, materia, profesor_materia,
--       matricula, tema, subtema, biblioteca, pregunta, progreso_tema,
--       evaluacion, auditoria_admin).
-- Ejecutar UNA sola vez, despues de Cerebrum.sql (y de la migracion de datos).
-- ============================================================================
USE `cerebrum`;

-- ----------------------------------------------------------------------------
-- 1. INSPECCION
-- ----------------------------------------------------------------------------
SHOW TABLES;
DESCRIBE `usuario`;
SHOW CREATE TABLE `usuario`;

-- Verifica motor y collation de todas las tablas (deben ser InnoDB / utf8mb4_unicode_ci)
SELECT TABLE_NAME, ENGINE, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'cerebrum';

-- ----------------------------------------------------------------------------
-- 2. MOTOR Y CHARSET (ya resueltos en el esquema nuevo)
--    Todas las tablas se crean con ENGINE=InnoDB y utf8mb4_unicode_ci.
--    OJO: NO ejecutar "CONVERT TO CHARACTER SET" sobre `usuario`: cambiaria
--    contrasena_hash de ascii_bin a utf8mb4 y se perderia la comparacion binaria.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 3. RENOMBRADOS perls -> perlas (ya resueltos en el esquema nuevo)
--    estudiantes.perls_disponibles -> usuario.perlas_disponibles
--    evaluacion.perls_obtenidas    -> evaluacion.perlas_ganadas
--    Nada que hacer.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 4. REESTRUCTURA DE EVALUACION (ya resuelta en el esquema nuevo)
--    * tipo_pregunta / opciones: ahora cada pregunta guarda sus opciones A-D
--      y `respuesta_correcta` (ENUM), y `uso` indica subtema / evaluacion_tema
--      / diagnostico. No hace falta catalogo de tipos.
--    * evaluacion pertenece a un estudiante a traves de id_matricula.
--    * preguntas_evaluacion: las respuestas van en evaluacion.respuestas_json.
--    Nada que hacer.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 5. UNIQUE y CHECK que AUN FALTAN en el esquema nuevo
--    (los demas ya existen: uq_usuario_correo, uq_usuario_documento,
--     uq_materia_nombre, chk_usuario_activo/bloqueado, chk_matricula_nota,
--     chk_ev_nota/porcentaje, ENUM de rol, tipo_documento, tipo_recurso, etc.;
--     los contadores son UNSIGNED, asi que ya no pueden ser negativos)
-- ----------------------------------------------------------------------------

-- Antes de crear los UNIQUE, estas consultas deben devolver 0 filas:
SELECT id_curso, id_materia, nombre_tema, COUNT(*) AS n
FROM `tema` GROUP BY id_curso, id_materia, nombre_tema HAVING n > 1;

SELECT id_tema, nombre_subtema, COUNT(*) AS n
FROM `subtema` GROUP BY id_tema, nombre_subtema HAVING n > 1;

-- tema: no repetir el nombre dentro de la misma materia y curso
ALTER TABLE `tema`
  ADD CONSTRAINT `uq_tema_curso_mat_nombre` UNIQUE (`id_curso`, `id_materia`, `nombre_tema`);

-- subtema: no repetir el nombre dentro del mismo tema
ALTER TABLE `subtema`
  ADD CONSTRAINT `uq_subtema_tema_nombre` UNIQUE (`id_tema`, `nombre_subtema`);

-- usuario: tipo y numero de documento van juntos (ambos NULL o ambos con valor)
ALTER TABLE `usuario`
  ADD CONSTRAINT `chk_usuario_documento`
  CHECK ((`tipo_documento` IS NULL) = (`numero_documento` IS NULL));

-- evaluacion: los aciertos no pueden superar el total de preguntas
ALTER TABLE `evaluacion`
  ADD CONSTRAINT `chk_ev_aciertos` CHECK (`aciertos` <= `total_preguntas`);

-- Opcional: el viejo script permitia el tipo 'multimedia' en el contenido.
-- Si lo quieres en biblioteca, descomenta:
-- ALTER TABLE `biblioteca`
--   MODIFY COLUMN `tipo_recurso`
--   ENUM('lectura', 'guia', 'video', 'pdf', 'enlace', 'multimedia') NOT NULL DEFAULT 'lectura';

-- ----------------------------------------------------------------------------
-- 6. ADD COLUMN en usuario: fecha de ultima modificacion
--    (la columna de creacion ahora se llama creado_en; `salt` ya no existe
--     porque bcrypt guarda la sal dentro de contrasena_hash)
-- ----------------------------------------------------------------------------
ALTER TABLE `usuario`
  ADD COLUMN `actualizado_en` DATETIME NULL DEFAULT NULL
  ON UPDATE CURRENT_TIMESTAMP AFTER `creado_en`;

-- ----------------------------------------------------------------------------
-- 7. INDICES que aun faltan (idx_usuario_rol_activo, idx de matricula por
--    estudiante/curso, de evaluacion, etc. ya vienen en el esquema)
-- ----------------------------------------------------------------------------
CREATE INDEX `idx_usuario_apellidos` ON `usuario` (`primer_apellido`, `primer_nombre`);
CREATE INDEX `idx_matricula_fecha` ON `matricula` (`fecha_matricula`);

SHOW INDEX FROM `usuario`;
SHOW INDEX FROM `matricula`;

-- ----------------------------------------------------------------------------
-- 8. VERIFICACION FINAL de UNIQUE y CHECK
-- ----------------------------------------------------------------------------
SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'cerebrum' AND CONSTRAINT_TYPE IN ('UNIQUE', 'CHECK')
ORDER BY TABLE_NAME, CONSTRAINT_TYPE, CONSTRAINT_NAME;

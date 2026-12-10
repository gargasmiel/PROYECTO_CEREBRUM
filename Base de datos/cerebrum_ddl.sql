
USE `cerebrum`;


SHOW TABLES;
DESCRIBE `usuario`;
SHOW CREATE TABLE `usuario`;

-- Verifica motor y collation de todas las tablas (deben ser InnoDB / utf8mb4_unicode_ci)
SELECT TABLE_NAME, ENGINE, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'cerebrum';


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


ALTER TABLE `usuario`
  ADD COLUMN `actualizado_en` DATETIME NULL DEFAULT NULL
  ON UPDATE CURRENT_TIMESTAMP AFTER `creado_en`;

CREATE INDEX `idx_usuario_apellidos` ON `usuario` (`primer_apellido`, `primer_nombre`);
CREATE INDEX `idx_matricula_fecha` ON `matricula` (`fecha_matricula`);

SHOW INDEX FROM `usuario`;
SHOW INDEX FROM `matricula`;

SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'cerebrum' AND CONSTRAINT_TYPE IN ('UNIQUE', 'CHECK')
ORDER BY TABLE_NAME, CONSTRAINT_TYPE, CONSTRAINT_NAME;

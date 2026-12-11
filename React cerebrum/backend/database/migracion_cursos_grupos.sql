-- Ejecutar una sola vez en una base existente creada con el esquema anterior.
-- Los ids existentes y sus relaciones se conservan; los cursos actuales quedan
-- con grupo vacío y pueden seguir editándose desde Administración.
USE `cerebrum`;

ALTER TABLE `curso`
  MODIFY COLUMN `id_curso` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ADD COLUMN `grupo` VARCHAR(4) NOT NULL DEFAULT '' AFTER `numero_grado`,
  DROP INDEX `uq_curso_grado`,
  ADD UNIQUE KEY `uq_curso_grado_grupo` (`numero_grado`, `grupo`);

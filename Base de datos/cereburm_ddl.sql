-- 1. inspeccion show tables, describe, show create table
SHOW TABLES;
DESCRIBE `usuario`;
SHOW CREATE TABLE `usuario`;
-- 2. USUARIO: la tabla se creo sin ENGINE
ALTER TABLE `usuario`
  ENGINE = InnoDB,
  CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- 3. CHANGE COLUMN: cambiamos el nombre de perls por perlas
Alter table`estudiantes`
  CHANGE COLUMN `perls_disponibles` `perlas_disponibles` INT(11) not null default 0;

Alter table `evaluacion`
  CHANGE COLUMN `perls_obtenidas` `perlas_obtenidas` SMALLINT(6) not null default 0;

  -- 4. REESTRUCTURA DE LAS TABLAS DE EVALUACION 
-- 4.1 tipo_pregunta pasa a ser un catalogo (hoy depende de una pregunta)

ALTER TABLE `tipo_pregunta` DROP FOREIGN KEY `fk_tipo_pregunta`;
ALTER TABLE `tipo_pregunta`
  DROP INDEX `fk_tipo_pregunta`,
  DROP COLUMN `id_pregunta`,
  ADD CONSTRAINT `uq_tipo_pregunta_tipo` UNIQUE (`tipo`);

-- 4.2 la pregunta apunta a su tipo
ALTER TABLE `preguntas`
  ADD COLUMN `id_tipo` INT(11) NOT NULL AFTER `id_pregunta`;

ALTER TABLE `preguntas`
  ADD CONSTRAINT `fk_preguntas_tipo` FOREIGN KEY (`id_tipo`)
  REFERENCES `tipo_pregunta` (`id_tipo`) ON UPDATE CASCADE ON DELETE RESTRICT;

-- 4.3 la evaluacion pertenece a un estudiante (hoy no se sabe quien la presento)
ALTER TABLE `evaluacion`
  ADD COLUMN `id_estudiante` INT(11) NOT NULL AFTER `id_evaluacion`;

ALTER TABLE `evaluacion`
  ADD CONSTRAINT `fk_evaluacion_estudiante` FOREIGN KEY (`id_estudiante`)
  REFERENCES `estudiantes` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT;

-- 4.4 la opcion elegida debe pertenecer a la pregunta respondida
ALTER TABLE `opciones`
  ADD CONSTRAINT `uq_opciones_pregunta_opcion` UNIQUE (`id_pregunta`, `id_opcion`);

ALTER TABLE `preguntas_evaluacion`
  ADD CONSTRAINT `fk_pe_pregunta_opcion` FOREIGN KEY (`id_pregunta`, `id_opcion`)
  REFERENCES `opciones` (`id_pregunta`, `id_opcion`) ON UPDATE CASCADE ON DELETE RESTRICT;

  -- 5. ADD CONSTRAINT: UNIQUE y CHECK 
  ALTER TABLE `estudiantes`
  DROP INDEX `numero_documento`,
  ADD CONSTRAINT `uq_estudiantes_documento` UNIQUE (`tipo_documento`, `numero_documento`),
  ADD CONSTRAINT `chk_estudiantes_tipo_doc` CHECK (`tipo_documento` IN ('CC', 'TI', 'CE', 'PA')),
  ADD CONSTRAINT `chk_estudiantes_creditos` CHECK (`creditos_disponibles` >= 0),
  ADD CONSTRAINT `chk_estudiantes_perlas` CHECK (`perlas_disponibles` >= 0),
  ADD CONSTRAINT `chk_estudiantes_racha` CHECK (`racha` >= 0),
  ADD CONSTRAINT `chk_estudiantes_verificada` CHECK (`cuenta_verificada` IN (0, 1));

ALTER TABLE `profesor`
  ADD CONSTRAINT `chk_profesor_tipo_doc` CHECK (`tipo_documento` IN ('CC', 'TI', 'CE', 'PA'));

ALTER TABLE `admin_academia`
  ADD CONSTRAINT `uq_admin_academia_nombre` UNIQUE (`nombre_academia`);

ALTER TABLE `materia`
  ADD CONSTRAINT `uq_materia_nombre` UNIQUE (`nombre`);

ALTER TABLE `tema`
  ADD CONSTRAINT `uq_tema_materia_nombre` UNIQUE (`id_materia`, `nombre_tema`);

ALTER TABLE `subtema`
  ADD CONSTRAINT `uq_subtema_tema_nombre` UNIQUE (`id_tema`, `nombre_subtema`);

ALTER TABLE `contenido`
  ADD CONSTRAINT `chk_contenido_tipo` CHECK (`tipo_contenido` IN ('video', 'pdf', 'lectura', 'enlace', 'multimedia'));

ALTER TABLE `matricula_materia`
  ADD CONSTRAINT `chk_mm_nota` CHECK (`nota` BETWEEN 0 AND 5),
  ADD CONSTRAINT `chk_mm_avance` CHECK (`avance` BETWEEN 0 AND 100);

ALTER TABLE `preguntas`
  ADD CONSTRAINT `chk_preguntas_dificultad` CHECK (`dificultad` IN ('facil', 'medio', 'dificil'));

ALTER TABLE `opciones`
  ADD CONSTRAINT `chk_opciones_correcta` CHECK (`es_correcta` IN (0, 1));

ALTER TABLE `evaluacion`
  ADD CONSTRAINT `chk_evaluacion_fechas` CHECK (`fecha_fin` >= `fecha_inicio`),
  ADD CONSTRAINT `chk_evaluacion_perlas` CHECK (`perlas_obtenidas` >= 0);

ALTER TABLE `preguntas_evaluacion`
  ADD CONSTRAINT `chk_pe_calificacion` CHECK (`calificacion` >= 0);

ALTER TABLE `suscripcion`
  ADD CONSTRAINT `chk_suscripcion_fechas` CHECK (`fecha_fin` > `fecha_inicio`),
  ADD CONSTRAINT `chk_suscripcion_tipo` CHECK (`tipo_suscripcion` IN ('Basica', 'Premium')),
  ADD CONSTRAINT `chk_suscripcion_estado` CHECK (`estado` IN (0, 1));

ALTER TABLE `login`
  ADD CONSTRAINT `chk_login_un_titular` CHECK (NOT (`id_estudiante` IS NOT NULL AND `id_profesor` IS NOT NULL));

-- usuario: una cuenta por persona, roles validos y vinculo coherente con el rol
ALTER TABLE `usuario`
  ADD CONSTRAINT `uq_usuario_estudiante` UNIQUE (`id_estudiante`),
  ADD CONSTRAINT `uq_usuario_profesor` UNIQUE (`id_profesor`),
  ADD CONSTRAINT `chk_usuario_rol` CHECK (`rol` IN ('admin', 'academia', 'profesor', 'estudiante')),
  ADD CONSTRAINT `chk_usuario_activo` CHECK (`activo` IN (0, 1)),
  ADD CONSTRAINT `chk_usuario_bloqueado` CHECK (`bloqueado` IN (0, 1)),
  ADD CONSTRAINT `chk_usuario_intentos` CHECK (`intentos_fallidos` >= 0),
  ADD CONSTRAINT `chk_usuario_vinculo` CHECK (
    NOT (`id_estudiante` IS NOT NULL AND `id_profesor` IS NOT NULL)
    AND (`rol` <> 'estudiante' OR `id_estudiante` IS NOT NULL)
    AND (`rol` <> 'profesor' OR `id_profesor` IS NOT NULL)
  );
  --6. ADD COLUMN / MODIFY en usuario
-- fecha de ultima modificacion 
ALTER TABLE `usuario`
  ADD COLUMN `actualizado_en` DATETIME NULL DEFAULT NULL
  ON UPDATE CURRENT_TIMESTAMP AFTER `fecha_creacion`;

ALTER TABLE `usuario`
  MODIFY COLUMN `salt` CHAR(32) NULL DEFAULT NULL;

--7. INDICES: create index / show index
CREATE INDEX `idx_estudiantes_apellidos` ON `estudiantes` (`primer_apellido`, `primer_nombre`);
CREATE INDEX `idx_matricula_fecha` ON `matricula` (`fecha_matricula`);
CREATE INDEX `idx_suscripcion_est_estado` ON `suscripcion` (`id_estudiante`, `estado`, `fecha_fin`);
CREATE INDEX `idx_usuario_rol` ON `usuario` (`rol`);
CREATE INDEX `idx_preguntas_dificultad` ON `preguntas` (`dificultad`);

SHOW INDEX FROM `usuario`;
SHOW INDEX FROM `estudiantes`;

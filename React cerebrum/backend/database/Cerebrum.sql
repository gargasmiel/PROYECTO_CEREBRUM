-- ============================================================================
-- CEREBRUM v4.2 — Esquema Relacional Optimizado (11 Entidades en 3FN)
-- Optimizaciones físicas InnoDB:
--   * Enteros exactos sin sobreasignación (TINYINT/SMALLINT/MEDIUMINT/INT UNSIGNED)
--   * CHAR(60) ASCII binario para bcrypt, ENUM(1B) en tipo_documento
--   * VARCHAR acotados en lugar de TEXT en preguntas/descripciones (tablas temp en RAM)
--   * Validación nativa CHECK (JSON_VALID(...)) y tipos TEXT en campos JSON
--   * Índices compuestos de cobertura para consultas O(log N)
-- Motor: MySQL 8.x / MariaDB 10.11+ (InnoDB, utf8mb4_unicode_ci)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `cerebrum`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cerebrum`;

SET NAMES utf8mb4;
SET sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- ----------------------------------------------------------------------------
-- 1. TABLA ÚNICA DE CUENTAS (usuario: admin, academia, profesor, estudiante)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `usuario` (
  `id_usuario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `primer_nombre` VARCHAR(50) NOT NULL,
  `segundo_nombre` VARCHAR(50) NULL DEFAULT NULL,
  `primer_apellido` VARCHAR(50) NOT NULL,
  `segundo_apellido` VARCHAR(50) NULL DEFAULT NULL,
  `tipo_documento` ENUM('TI', 'CC', 'CE', 'RC', 'PAS') NULL DEFAULT NULL,
  `numero_documento` VARCHAR(20) NULL DEFAULT NULL,
  `correo` VARCHAR(120) NOT NULL,
  `contrasena_hash` CHAR(60) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `telefono` VARCHAR(20) NULL DEFAULT NULL,
  `rol` ENUM('admin', 'academia', 'profesor', 'estudiante') NOT NULL,
  `especialidad` VARCHAR(100) NULL DEFAULT NULL,
  `perlas_disponibles` MEDIUMINT UNSIGNED NOT NULL DEFAULT 0,
  `racha_actual` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `ultima_actividad` DATE NULL DEFAULT NULL,
  `avatar_equipado` VARCHAR(60) NULL DEFAULT NULL,
  `marco_equipado` VARCHAR(60) NULL DEFAULT NULL,
  `tema_perfil_equipado` VARCHAR(60) NULL DEFAULT NULL,
  `insignia_equipada` VARCHAR(60) NULL DEFAULT NULL,
  `cosmeticos_comprados_json` TEXT NULL DEFAULT NULL,
  `logros_json` TEXT NULL DEFAULT NULL,
  `historial_perlas_json` TEXT NULL DEFAULT NULL,
  `intentos_fallidos` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `bloqueado` TINYINT(1) NOT NULL DEFAULT 0,
  `debe_cambiar_contrasena` TINYINT(1) NOT NULL DEFAULT 0,
  `token_version` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `ultimo_acceso` DATETIME NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `uq_usuario_correo` (`correo`),
  UNIQUE KEY `uq_usuario_documento` (`tipo_documento`, `numero_documento`),
  KEY `idx_usuario_rol_activo` (`rol`, `activo`),
  CONSTRAINT `chk_usuario_bloqueado` CHECK (`bloqueado` IN (0, 1)),
  CONSTRAINT `chk_usuario_activo` CHECK (`activo` IN (0, 1)),
  CONSTRAINT `chk_usuario_json_cosmeticos` CHECK (`cosmeticos_comprados_json` IS NULL OR JSON_VALID(`cosmeticos_comprados_json`)),
  CONSTRAINT `chk_usuario_json_logros` CHECK (`logros_json` IS NULL OR JSON_VALID(`logros_json`)),
  CONSTRAINT `chk_usuario_json_historial` CHECK (`historial_perlas_json` IS NULL OR JSON_VALID(`historial_perlas_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. ESTRUCTURA ESCOLAR: CURSOS POR GRADO Y GRUPO, MATERIAS Y ASIGNACIÓN DOCENTE
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `curso` (
  `id_curso` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `numero_grado` TINYINT UNSIGNED NOT NULL,
  `grupo` VARCHAR(4) NOT NULL DEFAULT '',
  `nombre` VARCHAR(40) NOT NULL,
  `nivel_escolar` ENUM('primaria', 'secundaria', 'media') NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_curso`),
  UNIQUE KEY `uq_curso_grado_grupo` (`numero_grado`, `grupo`),
  UNIQUE KEY `uq_curso_nombre` (`nombre`),
  CONSTRAINT `chk_curso_grado` CHECK (`numero_grado` BETWEEN 1 AND 11),
  CONSTRAINT `chk_curso_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `materia` (
  `id_materia` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  `descripcion` VARCHAR(300) NOT NULL,
  `icono` VARCHAR(50) NOT NULL DEFAULT 'bi-book',
  `creado_por` INT UNSIGNED NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_materia`),
  UNIQUE KEY `uq_materia_nombre` (`nombre`),
  KEY `idx_materia_activo` (`activo`),
  KEY `idx_materia_creado_por` (`creado_por`),
  CONSTRAINT `fk_materia_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_materia_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `profesor_materia` (
  `id_profesor` INT UNSIGNED NOT NULL,
  `id_materia` SMALLINT UNSIGNED NOT NULL,
  `id_curso` TINYINT UNSIGNED NOT NULL,
  `fecha_asignacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_profesor`, `id_materia`, `id_curso`),
  KEY `idx_pm_materia_curso` (`id_materia`, `id_curso`),
  KEY `idx_pm_curso` (`id_curso`),
  CONSTRAINT `fk_pm_profesor` FOREIGN KEY (`id_profesor`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_pm_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pm_curso` FOREIGN KEY (`id_curso`) REFERENCES `curso` (`id_curso`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `matricula` (
  `id_matricula` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_curso` TINYINT UNSIGNED NOT NULL,
  `registrado_por` INT UNSIGNED NULL DEFAULT NULL,
  `anio_lectivo` SMALLINT UNSIGNED NOT NULL,
  `fecha_matricula` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `nota_curso` DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  `notas_materias_json` TEXT NULL DEFAULT NULL,
  `diagnostico_puntaje` DECIMAL(5, 2) NULL DEFAULT NULL,
  `diagnostico_json` TEXT NULL DEFAULT NULL,
  `estado` ENUM('activa', 'promovida', 'suspendida', 'retirada') NOT NULL DEFAULT 'activa',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_matricula`),
  UNIQUE KEY `uq_matricula_est_curso_anio` (`id_estudiante`, `id_curso`, `anio_lectivo`),
  KEY `idx_matricula_est_estado` (`id_estudiante`, `estado`, `activo`, `anio_lectivo`),
  KEY `idx_matricula_curso_estado` (`id_curso`, `estado`, `activo`),
  KEY `idx_matricula_registrado_por` (`registrado_por`),
  CONSTRAINT `fk_matricula_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_matricula_curso` FOREIGN KEY (`id_curso`) REFERENCES `curso` (`id_curso`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_matricula_registrado_por` FOREIGN KEY (`registrado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_matricula_nota` CHECK (`nota_curso` BETWEEN 0.00 AND 5.00),
  CONSTRAINT `chk_matricula_diag_puntaje` CHECK (`diagnostico_puntaje` IS NULL OR (`diagnostico_puntaje` BETWEEN 0.00 AND 100.00)),
  CONSTRAINT `chk_matricula_activo` CHECK (`activo` IN (0, 1)),
  CONSTRAINT `chk_matricula_json_materias` CHECK (`notas_materias_json` IS NULL OR JSON_VALID(`notas_materias_json`)),
  CONSTRAINT `chk_matricula_json_diag` CHECK (`diagnostico_json` IS NULL OR JSON_VALID(`diagnostico_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. CURRÍCULO, BIBLIOTECA Y BANCO UNIFICADO DE PREGUNTAS ABCD
--    (Los subtemas son directamente los niveles evaluables)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `tema` (
  `id_tema` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_curso` TINYINT UNSIGNED NOT NULL,
  `id_materia` SMALLINT UNSIGNED NOT NULL,
  `nombre_tema` VARCHAR(150) NOT NULL,
  `descripcion` VARCHAR(400) NOT NULL,
  `orden` TINYINT UNSIGNED NOT NULL,
  `perlas_evaluacion` SMALLINT UNSIGNED NOT NULL DEFAULT 25,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_tema`),
  UNIQUE KEY `uq_tema_curso_mat_orden` (`id_curso`, `id_materia`, `orden`),
  KEY `idx_tema_curso_mat_activo` (`id_curso`, `id_materia`, `activo`, `orden`),
  KEY `idx_tema_materia` (`id_materia`),
  KEY `idx_tema_creado_por` (`creado_por`),
  CONSTRAINT `fk_tema_curso` FOREIGN KEY (`id_curso`) REFERENCES `curso` (`id_curso`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tema_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tema_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_tema_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `subtema` (
  `id_subtema` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_tema` SMALLINT UNSIGNED NOT NULL,
  `nombre_subtema` VARCHAR(150) NOT NULL,
  `descripcion` VARCHAR(400) NOT NULL,
  `orden` TINYINT UNSIGNED NOT NULL,
  `perlas_recompensa` SMALLINT UNSIGNED NOT NULL DEFAULT 10,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_subtema`),
  UNIQUE KEY `uq_subtema_tema_orden` (`id_tema`, `orden`),
  KEY `idx_subtema_tema_activo` (`id_tema`, `activo`, `orden`),
  KEY `idx_subtema_creado_por` (`creado_por`),
  CONSTRAINT `fk_subtema_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_subtema_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_subtema_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `biblioteca` (
  `id_biblioteca` MEDIUMINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_tema` SMALLINT UNSIGNED NOT NULL,
  `id_subtema` SMALLINT UNSIGNED NULL DEFAULT NULL,
  `titulo` VARCHAR(150) NOT NULL,
  `contenido_texto` TEXT NOT NULL,
  `tipo_recurso` ENUM('lectura', 'guia', 'video', 'pdf', 'enlace') NOT NULL DEFAULT 'lectura',
  `url_recurso` VARCHAR(350) NULL DEFAULT NULL,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_biblioteca`),
  KEY `idx_bib_tema_activo` (`id_tema`, `activo`, `id_subtema`),
  KEY `idx_bib_subtema` (`id_subtema`),
  KEY `idx_bib_creado_por` (`creado_por`),
  CONSTRAINT `fk_bib_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_bib_subtema` FOREIGN KEY (`id_subtema`) REFERENCES `subtema` (`id_subtema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_bib_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_bib_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pregunta` (
  `id_pregunta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_curso` TINYINT UNSIGNED NOT NULL,
  `id_materia` SMALLINT UNSIGNED NOT NULL,
  `id_tema` SMALLINT UNSIGNED NULL DEFAULT NULL,
  `id_subtema` SMALLINT UNSIGNED NULL DEFAULT NULL,
  `uso` ENUM('subtema', 'evaluacion_tema', 'diagnostico') NOT NULL DEFAULT 'subtema',
  `bloque_pool` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `enunciado` VARCHAR(500) NOT NULL,
  `opcion_a` VARCHAR(255) NOT NULL,
  `opcion_b` VARCHAR(255) NOT NULL,
  `opcion_c` VARCHAR(255) NOT NULL,
  `opcion_d` VARCHAR(255) NOT NULL,
  `respuesta_correcta` ENUM('A', 'B', 'C', 'D') NOT NULL,
  `explicacion` VARCHAR(400) NOT NULL,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_pregunta`),
  KEY `idx_preg_subtema` (`id_subtema`, `uso`, `bloque_pool`, `activo`),
  KEY `idx_preg_tema` (`id_tema`, `uso`, `activo`),
  KEY `idx_preg_diag` (`id_curso`, `id_materia`, `uso`, `activo`),
  KEY `idx_preg_creado` (`creado_por`),
  CONSTRAINT `fk_preg_curso` FOREIGN KEY (`id_curso`) REFERENCES `curso` (`id_curso`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_preg_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_preg_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_preg_subtema` FOREIGN KEY (`id_subtema`) REFERENCES `subtema` (`id_subtema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_preg_creado` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_preg_bloque` CHECK (`bloque_pool` IN (1, 2, 3)),
  CONSTRAINT `chk_preg_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. PROGRESO DE TEMA Y EVALUACIONES CON num_intento
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `progreso_tema` (
  `id_matricula` INT UNSIGNED NOT NULL,
  `id_tema` SMALLINT UNSIGNED NOT NULL,
  `tema_visto_biblioteca` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_visto_biblioteca` DATETIME NULL DEFAULT NULL,
  `desbloqueado` TINYINT(1) NOT NULL DEFAULT 0,
  `subtemas_completados` TINYINT(1) NOT NULL DEFAULT 0,
  `evaluacion_aprobada` TINYINT(1) NOT NULL DEFAULT 0,
  `num_intentos_eval` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `nota_evaluacion` DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  `nota_tema` DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  `notas_subtemas_json` TEXT NULL DEFAULT NULL,
  `perlas_tema_otorgadas` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_actualizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_matricula`, `id_tema`),
  KEY `idx_pt_tema` (`id_tema`),
  CONSTRAINT `fk_pt_matricula` FOREIGN KEY (`id_matricula`) REFERENCES `matricula` (`id_matricula`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pt_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pt_flags` CHECK (
    `tema_visto_biblioteca` IN (0, 1) AND
    `desbloqueado` IN (0, 1) AND
    `subtemas_completados` IN (0, 1) AND
    `evaluacion_aprobada` IN (0, 1) AND
    `perlas_tema_otorgadas` IN (0, 1)
  ),
  CONSTRAINT `chk_pt_notas` CHECK (`nota_evaluacion` BETWEEN 0.00 AND 5.00 AND `nota_tema` BETWEEN 0.00 AND 5.00),
  CONSTRAINT `chk_pt_json_subtemas` CHECK (`notas_subtemas_json` IS NULL OR JSON_VALID(`notas_subtemas_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `evaluacion` (
  `id_evaluacion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_matricula` INT UNSIGNED NOT NULL,
  `id_tema` SMALLINT UNSIGNED NOT NULL,
  `id_subtema` SMALLINT UNSIGNED NULL DEFAULT NULL,
  `tipo` ENUM('subtema', 'evaluacion_tema') NOT NULL,
  `num_intento` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `bloque_usado` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `aciertos` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `total_preguntas` TINYINT UNSIGNED NOT NULL DEFAULT 10,
  `porcentaje` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `nota` DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  `aprobado` TINYINT(1) NOT NULL DEFAULT 0,
  `perlas_ganadas` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `tiempo_estudio_seg` MEDIUMINT UNSIGNED NOT NULL DEFAULT 0,
  `respuestas_json` TEXT NOT NULL,
  `fecha_realizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_evaluacion`),
  KEY `idx_ev_mat_tema_tipo` (`id_matricula`, `id_tema`, `tipo`, `id_subtema`),
  KEY `idx_ev_mat_subtema_int` (`id_matricula`, `id_subtema`, `num_intento`),
  KEY `idx_ev_mat_fecha` (`id_matricula`, `fecha_realizacion`),
  KEY `idx_ev_tema` (`id_tema`),
  CONSTRAINT `fk_ev_matricula` FOREIGN KEY (`id_matricula`) REFERENCES `matricula` (`id_matricula`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_ev_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_ev_subtema` FOREIGN KEY (`id_subtema`) REFERENCES `subtema` (`id_subtema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_ev_bloque` CHECK (`bloque_usado` IN (1, 2, 3)),
  CONSTRAINT `chk_ev_porcentaje` CHECK (`porcentaje` BETWEEN 0.00 AND 100.00),
  CONSTRAINT `chk_ev_nota` CHECK (`nota` BETWEEN 0.00 AND 5.00),
  CONSTRAINT `chk_ev_aprobado` CHECK (`aprobado` IN (0, 1)),
  CONSTRAINT `chk_ev_json_resp` CHECK (JSON_VALID(`respuestas_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. AUDITORÍA DE ACCIONES ADMINISTRATIVAS (reseteos de clave, bloqueos, etc.)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `auditoria_admin` (
  `id_auditoria` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_admin` INT UNSIGNED NOT NULL,
  `accion` VARCHAR(40) NOT NULL,
  `id_objetivo` INT UNSIGNED NULL DEFAULT NULL,
  `detalle` VARCHAR(300) NULL DEFAULT NULL,
  `ip` VARCHAR(45) NULL DEFAULT NULL,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_auditoria`),
  KEY `idx_aud_admin` (`id_admin`, `creado_en`),
  KEY `idx_aud_objetivo` (`id_objetivo`),
  CONSTRAINT `fk_aud_admin` FOREIGN KEY (`id_admin`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

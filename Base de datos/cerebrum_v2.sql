-- =============================================================================
-- CEREBRUM - Script DDL Maestro v2.0 (SSOT)
-- Motor: MySQL 8.x / MariaDB (InnoDB)
-- Codificacion: utf8mb4 / utf8mb4_unicode_ci
-- Entidades: 40 tablas normalizadas en 3FN (7 modulos, incluye matriz RBAC)
-- Politica referencial: ON UPDATE CASCADE ON DELETE RESTRICT (eliminacion logica)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `cerebrum`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cerebrum`;

SET NAMES utf8mb4;
SET sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- =============================================================================
-- MODULO 1: Usuarios, Seguridad, Roles RBAC y Perfiles (Tablas 1 - 8)
-- =============================================================================

CREATE TABLE IF NOT EXISTS `rol` (
  `id_rol` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(30) NOT NULL,
  `nombre` VARCHAR(50) NOT NULL,
  `descripcion` VARCHAR(255) NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `uq_rol_codigo` (`codigo`),
  UNIQUE KEY `uq_rol_nombre` (`nombre`),
  CONSTRAINT `chk_rol_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `permiso` (
  `id_permiso` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(100) NOT NULL,
  `nombre` VARCHAR(80) NOT NULL,
  `modulo` VARCHAR(60) NOT NULL DEFAULT 'general',
  `descripcion` VARCHAR(255) NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_permiso`),
  UNIQUE KEY `uq_permiso_codigo` (`codigo`),
  UNIQUE KEY `uq_permiso_nombre` (`nombre`),
  CONSTRAINT `chk_permiso_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `rol_permiso` (
  `id_rol` INT UNSIGNED NOT NULL,
  `id_permiso` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `asignado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_rol`, `id_permiso`),
  KEY `idx_rp_permiso` (`id_permiso`),
  CONSTRAINT `fk_rp_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_rp_permiso` FOREIGN KEY (`id_permiso`) REFERENCES `permiso` (`id_permiso`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_rp_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `usuario` (
  `id_usuario` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_rol` INT UNSIGNED NOT NULL DEFAULT 4,
  `primer_nombre` VARCHAR(60) NOT NULL,
  `segundo_nombre` VARCHAR(60) NULL DEFAULT NULL,
  `primer_apellido` VARCHAR(60) NOT NULL,
  `segundo_apellido` VARCHAR(60) NULL DEFAULT NULL,
  `correo` VARCHAR(150) NOT NULL,
  `contrasena_hash` VARCHAR(255) NOT NULL,
  `rol` ENUM('admin', 'academia', 'profesor', 'estudiante') NOT NULL,
  `correo_verificado` TINYINT(1) NOT NULL DEFAULT 0,
  `intentos_fallidos` INT UNSIGNED NOT NULL DEFAULT 0,
  `bloqueado` TINYINT(1) NOT NULL DEFAULT 0,
  `ultimo_acceso` DATETIME NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `fecha_creacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `uq_usuario_correo` (`correo`),
  KEY `idx_usuario_rol` (`id_rol`),
  CONSTRAINT `fk_usuario_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_usuario_correo_verificado` CHECK (`correo_verificado` IN (0, 1)),
  CONSTRAINT `chk_usuario_bloqueado` CHECK (`bloqueado` IN (0, 1)),
  CONSTRAINT `chk_usuario_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `token_seguridad` (
  `id_token` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `tipo` ENUM('verificacion', 'recuperacion_enlace', 'recuperacion_codigo', 'refresh', 'revocacion') NOT NULL,
  `token_hash` VARCHAR(255) NOT NULL,
  `expira_en` DATETIME NULL DEFAULT NULL,
  `usado` TINYINT(1) NOT NULL DEFAULT 0,
  `revocado` TINYINT(1) NOT NULL DEFAULT 0,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_token`),
  UNIQUE KEY `uq_token_seguridad_hash` (`token_hash`),
  KEY `idx_token_usuario_tipo` (`id_usuario`, `tipo`, `revocado`, `usado`),
  CONSTRAINT `fk_token_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_token_usado` CHECK (`usado` IN (0, 1)),
  CONSTRAINT `chk_token_revocado` CHECK (`revocado` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `academia` (
  `id_academia` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `nit` VARCHAR(30) NOT NULL,
  `direccion` VARCHAR(255) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_academia`),
  UNIQUE KEY `uq_academia_usuario` (`id_usuario`),
  UNIQUE KEY `uq_academia_nit` (`nit`),
  CONSTRAINT `fk_academia_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_academia_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `estudiante` (
  `id_estudiante` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `id_academia` INT UNSIGNED NULL DEFAULT NULL,
  `tipo_documento` VARCHAR(20) NULL DEFAULT NULL,
  `numero_documento` VARCHAR(30) NULL DEFAULT NULL,
  `telefono` VARCHAR(20) NULL DEFAULT NULL,
  `creditos_disponibles` INT UNSIGNED NOT NULL DEFAULT 0,
  `perlas_disponibles` INT UNSIGNED NOT NULL DEFAULT 0,
  `racha_actual` INT UNSIGNED NOT NULL DEFAULT 0,
  `ultima_actividad` DATE NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estudiante`),
  UNIQUE KEY `uq_estudiante_usuario` (`id_usuario`),
  UNIQUE KEY `uq_estudiante_documento` (`tipo_documento`, `numero_documento`),
  KEY `idx_estudiante_academia` (`id_academia`),
  CONSTRAINT `fk_estudiante_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_estudiante_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_estudiante_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `profesor` (
  `id_profesor` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `id_academia` INT UNSIGNED NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(30) NOT NULL,
  `telefono` VARCHAR(20) NOT NULL,
  `especialidad` VARCHAR(100) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_profesor`),
  UNIQUE KEY `uq_profesor_usuario` (`id_usuario`),
  UNIQUE KEY `uq_profesor_documento` (`tipo_documento`, `numero_documento`),
  KEY `idx_profesor_academia` (`id_academia`),
  CONSTRAINT `fk_profesor_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_profesor_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_profesor_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `materia` (
  `id_materia` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_academia` INT UNSIGNED NULL DEFAULT NULL,
  `nombre` VARCHAR(120) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_materia`),
  KEY `idx_materia_academia` (`id_academia`),
  CONSTRAINT `fk_materia_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_materia_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tema` (
  `id_tema` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_materia` INT UNSIGNED NOT NULL,
  `nombre_tema` VARCHAR(150) NOT NULL,
  `introduccion_contenido` TEXT NOT NULL,
  `orden` INT UNSIGNED NOT NULL,
  `estado_aprobacion` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_tema`),
  UNIQUE KEY `uq_tema_materia_orden` (`id_materia`, `orden`),
  KEY `idx_tema_creado_por` (`creado_por`),
  CONSTRAINT `fk_tema_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tema_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_tema_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `subtema` (
  `id_subtema` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_tema` INT UNSIGNED NOT NULL,
  `nombre_subtema` VARCHAR(150) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `orden` INT UNSIGNED NOT NULL,
  `estado_aprobacion` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_subtema`),
  UNIQUE KEY `uq_subtema_tema_orden` (`id_tema`, `orden`),
  KEY `idx_subtema_creado_por` (`creado_por`),
  CONSTRAINT `fk_subtema_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_subtema_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_subtema_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `nivel` (
  `id_nivel` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_subtema` INT UNSIGNED NOT NULL,
  `nombre_nivel` VARCHAR(120) NOT NULL,
  `orden` INT UNSIGNED NOT NULL,
  `estado_aprobacion` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_nivel`),
  UNIQUE KEY `uq_nivel_subtema_orden` (`id_subtema`, `orden`),
  KEY `idx_nivel_creado_por` (`creado_por`),
  CONSTRAINT `fk_nivel_subtema` FOREIGN KEY (`id_subtema`) REFERENCES `subtema` (`id_subtema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_nivel_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_nivel_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `recurso_subtema` (
  `id_recurso` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_subtema` INT UNSIGNED NOT NULL,
  `titulo` VARCHAR(150) NOT NULL,
  `tipo_recurso` ENUM('video', 'pdf', 'lectura', 'enlace', 'multimedia') NOT NULL,
  `url_recurso` VARCHAR(500) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `estado_aprobacion` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_recurso`),
  KEY `idx_rec_subtema` (`id_subtema`),
  KEY `idx_rec_creado_por` (`creado_por`),
  CONSTRAINT `fk_recurso_subtema_subtema` FOREIGN KEY (`id_subtema`) REFERENCES `subtema` (`id_subtema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_recurso_subtema_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_recurso_subtema_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `biblioteca_recurso` (
  `id_biblioteca` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_academia` INT UNSIGNED NULL DEFAULT NULL,
  `id_materia` INT UNSIGNED NULL DEFAULT NULL,
  `titulo` VARCHAR(150) NOT NULL,
  `categoria` VARCHAR(80) NOT NULL,
  `tipo_recurso` ENUM('video', 'pdf', 'lectura', 'enlace', 'multimedia') NOT NULL,
  `url_recurso` VARCHAR(500) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_biblioteca`),
  KEY `idx_biblioteca_academia` (`id_academia`),
  KEY `idx_biblioteca_materia` (`id_materia`),
  KEY `idx_biblioteca_creado_por` (`creado_por`),
  CONSTRAINT `fk_biblioteca_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_biblioteca_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_biblioteca_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_biblioteca_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `profesor_materia` (
  `id_profesor_materia` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_profesor` INT UNSIGNED NOT NULL,
  `id_materia` INT UNSIGNED NOT NULL,
  `es_otra_area` TINYINT(1) NOT NULL DEFAULT 0,
  `autorizado_por` INT UNSIGNED NULL DEFAULT NULL,
  `fecha_asignacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_profesor_materia`),
  UNIQUE KEY `uq_profesor_materia` (`id_profesor`, `id_materia`),
  KEY `idx_pm_materia` (`id_materia`),
  KEY `idx_pm_autorizado_por` (`autorizado_por`),
  CONSTRAINT `fk_pm_profesor` FOREIGN KEY (`id_profesor`) REFERENCES `profesor` (`id_profesor`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pm_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pm_autorizado_por` FOREIGN KEY (`autorizado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pm_otra_area` CHECK (`es_otra_area` IN (0, 1)),
  CONSTRAINT `chk_pm_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `matricula` (
  `id_matricula` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_academia` INT UNSIGNED NOT NULL,
  `fecha_matricula` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` ENUM('activa', 'suspendida', 'retirada') NOT NULL DEFAULT 'activa',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_matricula`),
  KEY `idx_matricula_estudiante` (`id_estudiante`),
  KEY `idx_matricula_academia` (`id_academia`),
  CONSTRAINT `fk_matricula_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_matricula_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_matricula_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `matricula_materia` (
  `id_matricula` INT UNSIGNED NOT NULL,
  `id_materia` INT UNSIGNED NOT NULL,
  `avance_porcentaje` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_matricula`, `id_materia`),
  KEY `idx_mm_materia` (`id_materia`),
  CONSTRAINT `fk_mm_matricula` FOREIGN KEY (`id_matricula`) REFERENCES `matricula` (`id_matricula`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_mm_materia` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_mm_avance` CHECK (`avance_porcentaje` BETWEEN 0.00 AND 100.00),
  CONSTRAINT `chk_mm_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `tipo_pregunta` (
  `id_tipo_pregunta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre_tipo` VARCHAR(80) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_tipo_pregunta`),
  UNIQUE KEY `uq_tipo_pregunta_nombre` (`nombre_tipo`),
  CONSTRAINT `chk_tipo_pregunta_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pregunta` (
  `id_pregunta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_nivel` INT UNSIGNED NOT NULL,
  `id_tipo_pregunta` INT UNSIGNED NOT NULL,
  `enunciado` TEXT NOT NULL,
  `dificultad` ENUM('facil', 'medio', 'dificil') NOT NULL,
  `bloque_pool` TINYINT UNSIGNED NOT NULL,
  `explicacion_basica` TEXT NOT NULL,
  `explicacion_ampliada` TEXT NULL DEFAULT NULL,
  `creado_por` INT UNSIGNED NOT NULL,
  `estado_aprobacion` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_pregunta`),
  KEY `idx_pregunta_nivel_pool` (`id_nivel`, `estado_aprobacion`, `activo`, `bloque_pool`),
  KEY `idx_pregunta_tipo` (`id_tipo_pregunta`),
  KEY `idx_pregunta_creado_por` (`creado_por`),
  CONSTRAINT `fk_pregunta_nivel` FOREIGN KEY (`id_nivel`) REFERENCES `nivel` (`id_nivel`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pregunta_tipo` FOREIGN KEY (`id_tipo_pregunta`) REFERENCES `tipo_pregunta` (`id_tipo_pregunta`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pregunta_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pregunta_bloque` CHECK (`bloque_pool` IN (1, 2, 3)),
  CONSTRAINT `chk_pregunta_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `opcion_respuesta` (
  `id_opcion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_pregunta` INT UNSIGNED NOT NULL,
  `texto_opcion` TEXT NOT NULL,
  `es_correcta` TINYINT(1) NOT NULL DEFAULT 0,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_opcion`),
  KEY `idx_opcion_pregunta` (`id_pregunta`),
  CONSTRAINT `fk_opcion_pregunta` FOREIGN KEY (`id_pregunta`) REFERENCES `pregunta` (`id_pregunta`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_opcion_correcta` CHECK (`es_correcta` IN (0, 1)),
  CONSTRAINT `chk_opcion_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `progreso_tema` (
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_tema` INT UNSIGNED NOT NULL,
  `intro_vista` TINYINT(1) NOT NULL DEFAULT 0,
  `desbloqueado` TINYINT(1) NOT NULL DEFAULT 0,
  `aprobado` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_actualizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estudiante`, `id_tema`),
  KEY `idx_pt_tema` (`id_tema`),
  CONSTRAINT `fk_pt_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pt_tema` FOREIGN KEY (`id_tema`) REFERENCES `tema` (`id_tema`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pt_intro_vista` CHECK (`intro_vista` IN (0, 1)),
  CONSTRAINT `chk_pt_desbloqueado` CHECK (`desbloqueado` IN (0, 1)),
  CONSTRAINT `chk_pt_aprobado` CHECK (`aprobado` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `progreso_nivel` (
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_nivel` INT UNSIGNED NOT NULL,
  `intentos_realizados` INT UNSIGNED NOT NULL DEFAULT 0,
  `desbloqueado` TINYINT(1) NOT NULL DEFAULT 0,
  `aprobado` TINYINT(1) NOT NULL DEFAULT 0,
  `mejor_puntaje` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `tiempo_estudio_seg` INT UNSIGNED NOT NULL DEFAULT 0,
  `fecha_actualizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estudiante`, `id_nivel`),
  KEY `idx_pn_nivel` (`id_nivel`),
  CONSTRAINT `fk_pn_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pn_nivel` FOREIGN KEY (`id_nivel`) REFERENCES `nivel` (`id_nivel`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pn_desbloqueado` CHECK (`desbloqueado` IN (0, 1)),
  CONSTRAINT `chk_pn_aprobado` CHECK (`aprobado` IN (0, 1)),
  CONSTRAINT `chk_pn_mejor_puntaje` CHECK (`mejor_puntaje` <= 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `intento_nivel` (
  `id_intento` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_nivel` INT UNSIGNED NOT NULL,
  `numero_intento` INT UNSIGNED NOT NULL,
  `bloque_usado` TINYINT UNSIGNED NOT NULL,
  `costo_creditos` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `aciertos` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `aprobado` TINYINT(1) NOT NULL DEFAULT 0,
  `perlas_ganadas` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `fecha_inicio` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_fin` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id_intento`),
  KEY `idx_intento_est_nivel` (`id_estudiante`, `id_nivel`, `numero_intento`),
  KEY `idx_intento_nivel` (`id_nivel`),
  CONSTRAINT `fk_intento_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_intento_nivel` FOREIGN KEY (`id_nivel`) REFERENCES `nivel` (`id_nivel`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_intento_bloque` CHECK (`bloque_usado` IN (1, 2, 3)),
  CONSTRAINT `chk_intento_aciertos` CHECK (`aciertos` <= 10),
  CONSTRAINT `chk_intento_aprobado` CHECK (`aprobado` IN (0, 1)),
  CONSTRAINT `chk_intento_perlas` CHECK (`perlas_ganadas` <= 21)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `respuesta_intento` (
  `id_respuesta` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_intento` INT UNSIGNED NOT NULL,
  `id_pregunta` INT UNSIGNED NOT NULL,
  `id_opcion` INT UNSIGNED NULL DEFAULT NULL,
  `es_correcta` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_respuesta`),
  UNIQUE KEY `uq_respuesta_intento_pregunta` (`id_intento`, `id_pregunta`),
  KEY `idx_ri_pregunta` (`id_pregunta`),
  KEY `idx_ri_opcion` (`id_opcion`),
  CONSTRAINT `fk_ri_intento` FOREIGN KEY (`id_intento`) REFERENCES `intento_nivel` (`id_intento`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_ri_pregunta` FOREIGN KEY (`id_pregunta`) REFERENCES `pregunta` (`id_pregunta`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_ri_opcion` FOREIGN KEY (`id_opcion`) REFERENCES `opcion_respuesta` (`id_opcion`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_ri_es_correcta` CHECK (`es_correcta` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `pregunta_diagnostica` (
  `id_pregunta_diag` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `area` ENUM('Matematicas', 'Ciencias Sociales', 'Biologia', 'Lectura Critica') NOT NULL,
  `enunciado` TEXT NOT NULL,
  `creado_por` INT UNSIGNED NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_pregunta_diag`),
  KEY `idx_pdiag_creado_por` (`creado_por`),
  CONSTRAINT `fk_pdiag_creado_por` FOREIGN KEY (`creado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pdiag_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `opcion_diagnostica` (
  `id_opcion_diag` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_pregunta_diag` INT UNSIGNED NOT NULL,
  `texto_opcion` TEXT NOT NULL,
  `es_correcta` TINYINT(1) NOT NULL DEFAULT 0,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_opcion_diag`),
  KEY `idx_odiag_pregunta` (`id_pregunta_diag`),
  CONSTRAINT `fk_odiag_pregunta` FOREIGN KEY (`id_pregunta_diag`) REFERENCES `pregunta_diagnostica` (`id_pregunta_diag`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_odiag_correcta` CHECK (`es_correcta` IN (0, 1)),
  CONSTRAINT `chk_odiag_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `diagnostico_estudiante` (
  `id_diagnostico` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `fecha_realizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `puntaje_global` TINYINT UNSIGNED NOT NULL,
  `resumen_areas_json` JSON NOT NULL,
  PRIMARY KEY (`id_diagnostico`),
  UNIQUE KEY `uq_diagnostico_estudiante` (`id_estudiante`),
  CONSTRAINT `fk_diag_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_diag_puntaje_global` CHECK (`puntaje_global` <= 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `respuesta_diagnostica` (
  `id_resp_diag` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_diagnostico` INT UNSIGNED NOT NULL,
  `id_pregunta_diag` INT UNSIGNED NOT NULL,
  `id_opcion_diag` INT UNSIGNED NOT NULL,
  `es_correcta` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_resp_diag`),
  UNIQUE KEY `uq_resp_diag_pregunta` (`id_diagnostico`, `id_pregunta_diag`),
  KEY `idx_rdiag_pregunta` (`id_pregunta_diag`),
  KEY `idx_rdiag_opcion` (`id_opcion_diag`),
  CONSTRAINT `fk_rdiag_diagnostico` FOREIGN KEY (`id_diagnostico`) REFERENCES `diagnostico_estudiante` (`id_diagnostico`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_rdiag_pregunta` FOREIGN KEY (`id_pregunta_diag`) REFERENCES `pregunta_diagnostica` (`id_pregunta_diag`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_rdiag_opcion` FOREIGN KEY (`id_opcion_diag`) REFERENCES `opcion_diagnostica` (`id_opcion_diag`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_rdiag_correcta` CHECK (`es_correcta` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `revision_publicacion` (
  `id_revision` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `entidad_tipo` ENUM('tema', 'subtema', 'nivel', 'recurso_subtema', 'pregunta') NOT NULL,
  `entidad_id` INT UNSIGNED NOT NULL,
  `tipo_accion` ENUM('creacion', 'reedicion') NOT NULL,
  `payload_propuesto` JSON NOT NULL,
  `estado` ENUM('en_revision', 'aprobado', 'rechazado') NOT NULL DEFAULT 'en_revision',
  `solicitado_por` INT UNSIGNED NOT NULL,
  `revisado_por` INT UNSIGNED NULL DEFAULT NULL,
  `observaciones` TEXT NULL DEFAULT NULL,
  `fecha_solicitud` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_revision` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id_revision`),
  KEY `idx_revision_estado_fecha` (`estado`, `entidad_tipo`, `fecha_solicitud`),
  KEY `idx_revision_solicitado` (`solicitado_por`),
  KEY `idx_revision_revisado` (`revisado_por`),
  CONSTRAINT `fk_rev_solicitado_por` FOREIGN KEY (`solicitado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_rev_revisado_por` FOREIGN KEY (`revisado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `movimiento_credito` (
  `id_movimiento_credito` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_intento` INT UNSIGNED NULL DEFAULT NULL,
  `tipo` ENUM('abono_verificacion', 'abono_logro', 'abono_actividad', 'consumo_intento', 'ajuste') NOT NULL,
  `cantidad` INT NOT NULL,
  `saldo_resultante` INT UNSIGNED NOT NULL,
  `fecha` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_movimiento_credito`),
  KEY `idx_mov_cred_est_fecha` (`id_estudiante`, `fecha`),
  KEY `idx_mov_cred_intento` (`id_intento`),
  CONSTRAINT `fk_mc_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_mc_intento` FOREIGN KEY (`id_intento`) REFERENCES `intento_nivel` (`id_intento`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `movimiento_perla` (
  `id_movimiento_perla` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_intento` INT UNSIGNED NULL DEFAULT NULL,
  `tipo` ENUM('acierto_primer_intento', 'abono_logro', 'compra_cosmetico') NOT NULL,
  `cantidad` INT NOT NULL,
  `saldo_resultante` INT UNSIGNED NOT NULL,
  `fecha` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_movimiento_perla`),
  KEY `idx_mov_perla_est_fecha` (`id_estudiante`, `fecha`),
  KEY `idx_mov_perla_intento` (`id_intento`),
  CONSTRAINT `fk_mp_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_mp_intento` FOREIGN KEY (`id_intento`) REFERENCES `intento_nivel` (`id_intento`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `logro` (
  `id_logro` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `criterio` VARCHAR(255) NOT NULL,
  `recompensa_creditos` INT UNSIGNED NOT NULL DEFAULT 0,
  `recompensa_perlas` INT UNSIGNED NOT NULL DEFAULT 0,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_logro`),
  UNIQUE KEY `uq_logro_nombre` (`nombre`),
  CONSTRAINT `chk_logro_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `estudiante_logro` (
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_logro` INT UNSIGNED NOT NULL,
  `fecha_obtencion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estudiante`, `id_logro`),
  KEY `idx_el_logro` (`id_logro`),
  CONSTRAINT `fk_el_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_el_logro` FOREIGN KEY (`id_logro`) REFERENCES `logro` (`id_logro`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cosmetico` (
  `id_cosmetico` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `tipo` ENUM('avatar', 'marco', 'tema_perfil', 'insignia_visual') NOT NULL,
  `precio_perlas` INT UNSIGNED NOT NULL,
  `url_asset` VARCHAR(500) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_cosmetico`),
  CONSTRAINT `chk_cosmetico_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `estudiante_cosmetico` (
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_cosmetico` INT UNSIGNED NOT NULL,
  `equipado` TINYINT(1) NOT NULL DEFAULT 0,
  `fecha_compra` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estudiante`, `id_cosmetico`),
  KEY `idx_ec_cosmetico` (`id_cosmetico`),
  CONSTRAINT `fk_ec_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_ec_cosmetico` FOREIGN KEY (`id_cosmetico`) REFERENCES `cosmetico` (`id_cosmetico`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_ec_equipado` CHECK (`equipado` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS `plan` (
  `id_plan` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `tipo` ENUM('gratuito', 'premium_mensual', 'premium_trimestral', 'premium_anual', 'institucional') NOT NULL,
  `precio` DECIMAL(10, 2) NOT NULL,
  `duracion_dias` INT UNSIGNED NULL DEFAULT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_plan`),
  UNIQUE KEY `uq_plan_nombre` (`nombre`),
  CONSTRAINT `chk_plan_precio` CHECK (`precio` >= 0.00),
  CONSTRAINT `chk_plan_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `suscripcion` (
  `id_suscripcion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_estudiante` INT UNSIGNED NOT NULL,
  `id_plan` INT UNSIGNED NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `estado` ENUM('pendiente', 'activa', 'vencida', 'cancelada') NOT NULL DEFAULT 'pendiente',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_suscripcion`),
  KEY `idx_susc_est_estado` (`id_estudiante`, `estado`, `fecha_fin`),
  KEY `idx_susc_plan` (`id_plan`),
  CONSTRAINT `fk_susc_estudiante` FOREIGN KEY (`id_estudiante`) REFERENCES `estudiante` (`id_estudiante`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_susc_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id_plan`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_susc_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `licencia_academia` (
  `id_licencia` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_academia` INT UNSIGNED NOT NULL,
  `id_plan` INT UNSIGNED NOT NULL,
  `cupo_estudiantes` INT UNSIGNED NOT NULL,
  `cupo_profesores` INT UNSIGNED NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `estado` ENUM('pendiente', 'activa', 'vencida', 'cancelada') NOT NULL DEFAULT 'pendiente',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_licencia`),
  KEY `idx_lic_acad_estado` (`id_academia`, `estado`, `fecha_fin`),
  KEY `idx_lic_plan` (`id_plan`),
  CONSTRAINT `fk_lic_academia` FOREIGN KEY (`id_academia`) REFERENCES `academia` (`id_academia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_lic_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id_plan`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_lic_activo` CHECK (`activo` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pago` (
  `id_pago` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_suscripcion` INT UNSIGNED NULL DEFAULT NULL,
  `id_licencia` INT UNSIGNED NULL DEFAULT NULL,
  `metodo` ENUM('pasarela_online', 'transferencia') NOT NULL,
  `referencia_externa` VARCHAR(100) NULL DEFAULT NULL,
  `monto` DECIMAL(10, 2) NOT NULL,
  `url_comprobante` VARCHAR(500) NULL DEFAULT NULL,
  `estado` ENUM('pendiente', 'aprobado', 'rechazado') NOT NULL DEFAULT 'pendiente',
  `validado_por` INT UNSIGNED NULL DEFAULT NULL,
  `fecha_pago` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_validacion` DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (`id_pago`),
  KEY `idx_pago_suscripcion` (`id_suscripcion`),
  KEY `idx_pago_licencia` (`id_licencia`),
  KEY `idx_pago_validado_por` (`validado_por`),
  CONSTRAINT `fk_pago_suscripcion` FOREIGN KEY (`id_suscripcion`) REFERENCES `suscripcion` (`id_suscripcion`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pago_licencia` FOREIGN KEY (`id_licencia`) REFERENCES `licencia_academia` (`id_licencia`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_pago_validado_por` FOREIGN KEY (`validado_por`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_pago_monto` CHECK (`monto` > 0.00)
 
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notificacion` (
  `id_notificacion` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` INT UNSIGNED NOT NULL,
  `titulo` VARCHAR(150) NOT NULL,
  `mensaje` TEXT NOT NULL,
  `tipo` VARCHAR(50) NOT NULL,
  `leida` TINYINT(1) NOT NULL DEFAULT 0,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_notificacion`),
  KEY `idx_notif_usr_leida` (`id_usuario`, `leida`, `creado_en`),
  CONSTRAINT `fk_notif_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_notif_leida` CHECK (`leida` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

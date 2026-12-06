-- Migración 001 — Módulo Admin: reseteo seguro de contraseñas + auditoría
-- Ejecutar UNA sola vez sobre una base `cerebrum` ya existente (no borra datos).
USE `cerebrum`;

ALTER TABLE `usuario`
  ADD COLUMN `debe_cambiar_contrasena` TINYINT(1) NOT NULL DEFAULT 0 AFTER `bloqueado`,
  ADD COLUMN `token_version` SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER `debe_cambiar_contrasena`;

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

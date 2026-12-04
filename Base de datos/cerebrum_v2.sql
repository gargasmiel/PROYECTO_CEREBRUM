CREATE DATABASE IF NOT EXISTS cerebrum
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE cerebrum;

CREATE TABLE usuario (
  id_usuario      INT NOT NULL AUTO_INCREMENT,
  primer_nombre      VARCHAR(50)  NOT NULL,
  segundo_nombre      VARCHAR(50)  NULL,
  primer_apellido      VARCHAR(50)  NOT NULL,
  segundo_apellido      VARCHAR(50)  NULL,
  fecha_nacimiento   DATE         NOT NULL,
  tipo_documento     VARCHAR(20)  NOT NULL,
  numero_documento      VARCHAR(20)  NOT NULL,
  correo       VARCHAR(120) NOT NULL,
  contrasena     VARCHAR(255) NOT NULL,
  hash char(64)not null,
  salt char(32) not null,
  telefono         VARCHAR(20)  NULL,
  perl_dis     VARCHAR(255) NULL,
  racha        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  rol          ENUM('Administrador','Profesor','Estudiante') NOT NULL,
  estado       TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_usuario_num_doc (numero_documento),
  UNIQUE KEY uq_usuario_correo (correo)
) ENGINE=InnoDB;


CREATE TABLE grado (
  id_grado INT         NOT NULL AUTO_INCREMENT,
  grado    VARCHAR(25) NOT NULL,
  PRIMARY KEY (id_grado),
  UNIQUE KEY uq_grado_nombre (grado)
) ENGINE=InnoDB;


CREATE TABLE curso (
  id_curso     INT          NOT NULL AUTO_INCREMENT,
  id_grado     INT          NOT NULL,
  curso        VARCHAR(25)  NOT NULL,
  notas_global VARCHAR(255) NULL,
  horario      DATE         NULL,
  PRIMARY KEY (id_curso),
  UNIQUE KEY uq_curso_grado_nombre (id_grado, curso),
  CONSTRAINT fk_curso_grado FOREIGN KEY (id_grado)
    REFERENCES grado (id_grado)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE matricula (
  id_matricula    INT         NOT NULL AUTO_INCREMENT,
  id_usuario  INT         NOT NULL,
  id_curso     INT NOT NULL,
  nombre_academia    VARCHAR(30) NULL,
  anio_matricula  YEAR        NOT NULL,
  fecha_matricula DATETIME       NOT NULL,
  estado_matri    TINYINT(1)  NOT NULL DEFAULT 1,
  PRIMARY KEY (id_matricula),
  UNIQUE KEY uq_matricula_usua_anio (id_usuario, anio_matricula),
  CONSTRAINT fk_matricula_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_matricula_curso FOREIGN KEY (id_curso)
    REFERENCES curso (id_curso)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE materia (
  id_materia   INT          NOT NULL AUTO_INCREMENT,
  nombre   VARCHAR(25)  NOT NULL,
  descripcion    VARCHAR(255) NULL,
  tipo_mat VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id_materia)
) ENGINE=InnoDB;


CREATE TABLE usuario_materia (
  id_usua_profesor INT NOT NULL,
  id_materia INT NOT NULL,
  PRIMARY KEY (id_usua_profesor, id_materia),
  KEY idx_usuario_materia_mat (id_materia),
  CONSTRAINT fk_um_profesor FOREIGN KEY (id_usua_profesor)
    REFERENCES usuario (id_usuario)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_um_materia FOREIGN KEY (id_materia)
    REFERENCES materia (id_materia)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE curso_materia (
  id_curso INT NOT NULL,
  id_materia   INT NOT NULL,
  PRIMARY KEY (id_curso, id_materia),
  KEY idx_curso_materia_mat (id_materia),
  CONSTRAINT fk_cm_curso FOREIGN KEY (id_curso)
    REFERENCES curso (id_curso)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cm_materia FOREIGN KEY (id_materia)
    REFERENCES materia (id_materia)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE tema (
  id_tema INT          NOT NULL AUTO_INCREMENT,
  id_materia  INT          NOT NULL,
  nombre  VARCHAR(100) NOT NULL,
  descripcion   VARCHAR(255) NULL,
  PRIMARY KEY (id_tema),
  KEY idx_tema_mat (id_materia),
  CONSTRAINT fk_tema_materia FOREIGN KEY (id_materia)
    REFERENCES materia (id_materia)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE subtema (
  id_subtema   INT          NOT NULL AUTO_INCREMENT,
  id_tema  INT          NOT NULL,
  nombre   VARCHAR(100) NOT NULL,
  descripcion   VARCHAR(255) NULL,
  PRIMARY KEY (id_subtema),
  KEY idx_subtema_tema (id_tema),
  CONSTRAINT fk_subtema_tema FOREIGN KEY (id_tema)
    REFERENCES tema (id_tema)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;


CREATE TABLE biblioteca_digital (
  id_recurso INT          NOT NULL AUTO_INCREMENT,
  id_subtema     INT          NULL,
  titulo     VARCHAR(50)  NOT NULL,
  descripcion     VARCHAR(255) NULL,
  tipo_recurso VARCHAR(30)  NOT NULL,
  url_recurso  VARCHAR(500) NOT NULL,
  PRIMARY KEY (id_recurso),
  KEY idx_biblioteca_sub (id_subtema),
  CONSTRAINT fk_biblioteca_subtema FOREIGN KEY (id_subtema)
    REFERENCES subtema (id_subtema)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE evaluacion (
  id_eva               INT           NOT NULL AUTO_INCREMENT,
  nombre               VARCHAR(50)   NOT NULL,
  descripcion               VARCHAR(255)  NULL,
  tipo_evaluacion             VARCHAR(30)   NOT NULL,
  enunciado                 VARCHAR(200)  NOT NULL,
  dificultad                 VARCHAR(20)   NOT NULL,
  texto_opcion            VARCHAR(100)  NULL,
  respuesta_estudiante VARCHAR(255)  NULL,
  correcto             TINYINT(1)    NULL,
  nota                 DECIMAL(5,2)  NULL,
  explicacion          VARCHAR(200)  NULL,
  numero_intentos         INT UNSIGNED  NULL DEFAULT 0,
  estado               VARCHAR(20)   NOT NULL,
  PRIMARY KEY (id_eva)
) ENGINE=InnoDB;


CREATE TABLE subtema_evaluacion (
  id_sub INT NOT NULL,
  id_eva INT NOT NULL,
  PRIMARY KEY (id_sub, id_eva),
  KEY idx_se_eva (id_eva),
  CONSTRAINT fk_se_subtema FOREIGN KEY (id_sub)
    REFERENCES subtema (id_subtema)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_se_evaluacion FOREIGN KEY (id_eva)
    REFERENCES evaluacion (id_eva)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;


DELIMITER $$

CREATE TRIGGER trg_matricula_solo_estudiante
BEFORE INSERT ON matricula
FOR EACH ROW
BEGIN
  IF (SELECT rol FROM usuario WHERE id_usuario = NEW.id_usuario) <> 'Estudiante' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo un usuario con rol Estudiante puede tener matricula';
  END IF;
END$$
   
CREATE TRIGGER trg_usuario_materia_solo_profesor
BEFORE INSERT ON usuario_materia
FOR EACH ROW
BEGIN
  IF (SELECT rol FROM usuario WHERE id_usuario = NEW.id_usua_profesor) <> 'Profesor' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo un usuario con rol Profesor puede asignarse a una materia';
  END IF;
END$$

DELIMITER ;

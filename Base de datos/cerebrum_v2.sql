
CREATE DATABASE IF NOT EXISTS `cerebrum`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cerebrum`;

SET NAMES utf8mb4;
SET sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';


create table if not exists usuario(
  id_usuario int not null auto_increment,
  primer_nombre varchar(50) not null,
  segundo_nombre varchar(50) null,
  primer_apellido varchar(50)not null,
  segundo_apellido varchar(50)null,
  fecha_nacimiento date not null,
  tipo_documento varchar(20) not null,
  numero_documento varchar(20) not null,
  correo varchar(120) not null,
  contraseña varchar(255) not null,
  hash char(64) not null,
  salt char(32) not null,
  telefono varchar(20) not null,
  perls_disponibles INT UNSIGNED not null,
  racha INT UNSIGNED not null,
  rol varchar(25) not null,
  estado boolean default true,

  constraint pk_usuario primary key (id_usuario),
  constraint uq_usuario_documento UNIQUE (numero_documento),

  constraint uq_usuario_correo UNIQUE (correo),
  constraint ch_usuario check(rol in ('admin','academia','profesor','estudiante'))
)engine=InnoDB;


CREATE TABLE IF NOT EXISTS matricula (
    id_matricula INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    nombre_academia VARCHAR(30) NOT NULL,
    fecha_matricula DATE NOT NULL,
    estado_matricula BOOLEAN DEFAULT TRUE,

    CONSTRAINT pk_matricula
        PRIMARY KEY (id_matricula),

    CONSTRAINT uq_matricula_usuario
        UNIQUE (id_usuario),

    CONSTRAINT fk_matricula_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)

) ENGINE=InnoDB;

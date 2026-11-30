CREATE DATABASE cerebrum
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE cerebrum;

create table token_seguridad(
    id_token int not null auto_increment,
    id_usuario int not null,
    token varchar(255) not null,
    tipo_token varchar (25)
    fecha_expiracion datetime,
    utilizado boolean default false,
    constraint pk_token_seguridad primary key (id_token),
    constraint fk_token_usuario foreign key (id_usuario)
    references usuario (id_usuario),
    constraint uq_token_seguridad_token unique(token)
)engine=InnoDB;

CREATE TABLE rol(
    id_rol int not null auto_increment,
    nombre varchar(50) not null,
    descripcion varchar(255) null,
    activo boolean default true,

    constraint pk_rol primary key(id_rol)
    constraint uq_rol_nombre unique (nombre)
) engine=InnoDB;

CREATE table rol_permiso(
    id_rol int not null,
    id_permiso int not null,
    constraint pk_rol_permiso (id_rol, id_permiso)
    constraint fk_rol (id_rol) references rol (id_rol)
    constraint fk_permiso(id_permiso) references permiso(id_permiso)
)engine= InnoDB;

create table permiso(
    id_permiso INT not null auto_increment,
    nombre varchar(80) not null,
    codigo varchar(100) not null
    descripcion varchar(255) null,
    constraint pk_permiso primary key (id_permiso),
    constraint uq_permiso_nombre unique(nombre),
    constraint uq_permiso_codigo unique(codigo)
)engine=InnoDB;


CREATE table usuario(
    id_usuario int not null auto_increment,
    id_rol int not null,
    correo varchar (120) not null,
    contraseña varchar(255) not null,
    tipo_documento varchar(20) not null,
    numero_documento varchar(20) not null,
    primer_nombre varchar(50) not null,
    segundo_nombre varchar(50)null,
    primer_apellido varchar(50) not null,
    segundo_apellido varchar(50)null,
    telefono varchar(20) not null,
    estado boolean default true,
    constraint pk_usuario primary key(id_usuario),
    constraint uq_usuario_correo unique(correo),
    constraint uq_usuario_numero_documento unique(numero_documento),
    constraint fk_usuario_rol foreign key (id_rol)
    references rol(id_rol)
)engine=InnoDB;

create table academia(
    id_academia int not null auto_increment,
    id_usuario int not null,
    nombre varchar(100) not null,
    nit varchar(20) not null,
    activo boolean default true,
    constraint pk_academia primary key (id_academia),
    constraint uq_academia_usuario unique(id_usuario),
    constraint uq_academia_nit unique (nit),
    constraint fk_academia_usuario foreign key(id_usuario)
    references usuario(id_usuario)
)engine=InnoDB;

create table profesor(
    id_profesor int not null auto_increment,
    id_usuario int not null,
    id_academia int not null,
    especializacion varchar(100) not null,

    constraint pk_profesor primary key(id_profesor),
    constraint uq_profesor_usuario unique(id_usuario),
    constraint fk_profesor_usuario foreign key (id_usuario)
    references usuario(id_usuario)
)engine=InnoDB;


-- ============================================================================
-- CEREBRUM — Migración de datos (ceredt.sql, esquema antiguo) -> Cerebrum.sql v4.2
-- Ejecutar DESPUÉS de crear el esquema con Cerebrum.sql.
-- Ajusta @id_curso y @anio_lectivo si es necesario (el esquema viejo no tenía cursos).
-- Contraseña de todas las cuentas migradas: Demo1234 (bcrypt, cost 12).
-- ============================================================================
USE `cerebrum`;
SET NAMES utf8mb4;

SET @id_curso      = 6;     -- curso al que se asignan temas, preguntas y matrículas
SET @anio_lectivo  = 2026;
SET @hash          = '$2b$12$qP.a3kwg74oBz4VJPFGZDuZ/OevO/.bwO7rx6dOz.OIyqI1xvvKRy';

START TRANSACTION;

-- 1. usuario (estudiantes, profesores, academias y un admin nuevo)
-- ultimo_acceso: NOW() si la cuenta estaba activa en el esquema viejo.
INSERT INTO `usuario`
 (`id_usuario`,`primer_nombre`,`segundo_nombre`,`primer_apellido`,`segundo_apellido`,`tipo_documento`,`numero_documento`,`correo`,`contrasena_hash`,`telefono`,`rol`,`especialidad`,`perlas_disponibles`,`racha_actual`,`intentos_fallidos`,`bloqueado`,`debe_cambiar_contrasena`,`ultimo_acceso`,`activo`)
VALUES
(1, 'Gabriel', 'Jose', 'Fernandez', 'Paez', 'CC', '1001001001', 'estudiante1@cerebrum.com', @hash, '3001112233', 'estudiante', NULL, 50, 7, 0, 0, 0, NOW(), 1),
(2, 'Laura', 'Camila', 'Rodriguez', 'Perez', 'CC', '1001001002', 'estudiante2@cerebrum.com', @hash, '3001112234', 'estudiante', NULL, 30, 5, 0, 0, 0, NOW(), 1),
(3, 'Andres', 'Felipe', 'Martinez', 'Lopez', 'CC', '1001001003', 'estudiante3@cerebrum.com', @hash, '3001112235', 'estudiante', NULL, 80, 12, 0, 0, 0, NOW(), 1),
(4, 'Daniela', 'Sofia', 'Garcia', 'Torres', 'CC', '1001001004', 'estudiante4@cerebrum.com', @hash, '3001112236', 'estudiante', NULL, 20, 3, 1, 0, 0, NOW(), 1),
(5, 'Juan', 'David', 'Lopez', 'Ramirez', 'CC', '1001001005', 'estudiante5@cerebrum.com', @hash, '3001112237', 'estudiante', NULL, 45, 8, 0, 0, 0, NOW(), 1),
(6, 'Valentina', 'Isabel', 'Castro', 'Moreno', 'CC', '1001001006', 'estudiante6@cerebrum.com', @hash, '3001112238', 'estudiante', NULL, 25, 4, 0, 0, 0, NOW(), 1),
(7, 'Santiago', 'Andres', 'Herrera', 'Diaz', 'CC', '1001001007', 'estudiante7@cerebrum.com', @hash, '3001112239', 'estudiante', NULL, 60, 10, 0, 0, 0, NOW(), 1),
(8, 'Maria', 'Alejandra', 'Rojas', 'Vargas', 'CC', '1001001008', 'estudiante8@cerebrum.com', @hash, '3001112240', 'estudiante', NULL, 35, 6, 0, 0, 0, NOW(), 1),
(9, 'Sebastian', 'David', 'Gomez', 'Ruiz', 'CC', '1001001009', 'estudiante9@cerebrum.com', @hash, '3001112241', 'estudiante', NULL, 15, 2, 5, 1, 0, NULL, 0),
(10, 'Camila', 'Andrea', 'Morales', 'Cruz', 'CC', '1001001010', 'estudiante10@cerebrum.com', @hash, '3001112242', 'estudiante', NULL, 40, 9, 0, 0, 0, NOW(), 1),
(11, 'Nicolas', 'Esteban', 'Jimenez', 'Ortiz', 'CC', '1001001011', 'estudiante11@cerebrum.com', @hash, '3001112243', 'estudiante', NULL, 55, 11, 0, 0, 0, NOW(), 1),
(12, 'Isabella', 'Maria', 'Torres', 'Silva', 'CC', '1001001012', 'estudiante12@cerebrum.com', @hash, '3001112244', 'estudiante', NULL, 30, 5, 0, 0, 0, NOW(), 1),
(13, 'Mateo', 'Alejandro', 'Diaz', 'Mendoza', 'CC', '1001001013', 'estudiante13@cerebrum.com', @hash, '3001112245', 'estudiante', NULL, 45, 8, 0, 0, 0, NOW(), 1),
(14, 'Sara', 'Valentina', 'Reyes', 'Castillo', 'CC', '1001001014', 'estudiante14@cerebrum.com', @hash, '3001112246', 'estudiante', NULL, 25, 4, 0, 0, 0, NOW(), 1),
(15, 'Samuel', 'Andres', 'Vargas', 'Molina', 'CC', '1001001015', 'estudiante15@cerebrum.com', @hash, '3001112247', 'estudiante', NULL, 75, 15, 0, 0, 0, NOW(), 1),
(16, 'Juliana', 'Paola', 'Cortes', 'Navarro', 'CC', '1001001016', 'estudiante16@cerebrum.com', @hash, '3001112248', 'estudiante', NULL, 10, 1, 0, 0, 0, NOW(), 1),
(17, 'David', 'Santiago', 'Ortega', 'Rios', 'CC', '1001001017', 'estudiante17@cerebrum.com', @hash, '3001112249', 'estudiante', NULL, 50, 7, 0, 0, 0, NOW(), 1),
(18, 'Mariana', 'Lucia', 'Acosta', 'Pineda', 'CC', '1001001018', 'estudiante18@cerebrum.com', @hash, '3001112250', 'estudiante', NULL, 40, 6, 0, 0, 0, NOW(), 1),
(19, 'Alejandro', 'Jose', 'Mendez', 'Leon', 'CC', '1001001019', 'estudiante19@cerebrum.com', @hash, '3001112251', 'estudiante', NULL, 65, 13, 0, 0, 0, NOW(), 1),
(20, 'Carlos', 'Alberto', 'Ramirez', 'Gomez', 'CC', '80010001', 'profesor1@cerebrum.com', @hash, '3105551001', 'profesor', NULL, 0, 0, 0, 0, 0, NOW(), 1),
(21, 'Patricia', 'Elena', 'Morales', 'Diaz', 'CC', '80010002', 'profesor2@cerebrum.com', @hash, '3105551002', 'profesor', NULL, 0, 0, 0, 0, 0, NOW(), 1),
(22, 'Andres', 'Felipe', 'Castillo', 'Rojas', 'CC', '80010003', 'profesor3@cerebrum.com', @hash, '3105551003', 'profesor', NULL, 0, 0, 0, 0, 0, NOW(), 1),
(23, 'Monica', 'Isabel', 'Torres', 'Vargas', 'CC', '80010004', 'profesor4@cerebrum.com', @hash, '3105551004', 'profesor', NULL, 0, 0, 0, 0, 0, NOW(), 1),
(24, 'Gabriel', NULL, 'Fernandez', NULL, NULL, NULL, 'academia1@cerebrum.com', @hash, NULL, 'academia', 'Academia CEREBRUM - Bogota, Colombia', 0, 0, 0, 0, 1, NULL, 1),
(25, 'Laura', NULL, 'Martinez', NULL, NULL, NULL, 'academia2@cerebrum.com', @hash, NULL, 'academia', 'Academia Aprender - Medellin, Colombia', 0, 0, 0, 0, 1, NULL, 1),
(26, 'Carlos', NULL, 'Ramirez', NULL, NULL, NULL, 'academia3@cerebrum.com', @hash, NULL, 'academia', 'Academia Saber - Cali, Colombia', 0, 0, 0, 0, 1, NULL, 1),
(27, 'Administrador', NULL, 'Cerebrum', NULL, NULL, NULL, 'admin@cerebrum.com', @hash, NULL, 'admin', NULL, 0, 0, 0, 0, 1, NULL, 1);

-- 2. curso (grados 1 a 11; el esquema viejo no tenia cursos)
INSERT INTO `curso` (`id_curso`,`numero_grado`,`nombre`,`nivel_escolar`,`activo`) VALUES
(1, 1, 'Primero', 'primaria', 1),
(2, 2, 'Segundo', 'primaria', 1),
(3, 3, 'Tercero', 'primaria', 1),
(4, 4, 'Cuarto', 'primaria', 1),
(5, 5, 'Quinto', 'primaria', 1),
(6, 6, 'Sexto', 'secundaria', 1),
(7, 7, 'Septimo', 'secundaria', 1),
(8, 8, 'Octavo', 'secundaria', 1),
(9, 9, 'Noveno', 'secundaria', 1),
(10, 10, 'Decimo', 'media', 1),
(11, 11, 'Once', 'media', 1);

-- 3. materia (creado_por = profesor que la tenia asignada; icono asignado por mi)
INSERT INTO `materia` (`id_materia`,`nombre`,`descripcion`,`icono`,`creado_por`,`activo`) VALUES
(1, 'Matematicas', 'Estudio de numeros, operaciones, algebra y geometria.', 'bi-calculator', 20, 1),
(2, 'Ciencias Sociales', 'Estudio de la sociedad, historia y geografia.', 'bi-globe-americas', 21, 1),
(3, 'Biologia', 'Estudio de los seres vivos y sus procesos.', 'bi-bug', 22, 1),
(4, 'Lectura Critica', 'Comprension, interpretacion y analisis de textos.', 'bi-journal-text', 23, 1);

-- 4. profesor_materia (profesor de cada materia, en el curso @id_curso)
INSERT INTO `profesor_materia` (`id_profesor`,`id_materia`,`id_curso`) VALUES
(20, 1, @id_curso),
(21, 2, @id_curso),
(22, 3, @id_curso),
(23, 4, @id_curso);

-- 5. matricula (nota_curso = promedio de matricula_materia; notas_materias_json = nota y avance por materia)
INSERT INTO `matricula` (`id_matricula`,`id_estudiante`,`id_curso`,`anio_lectivo`,`fecha_matricula`,`nota_curso`,`notas_materias_json`,`estado`,`activo`) VALUES
(1, 1, @id_curso, @anio_lectivo, '2026-01-10', 4.38, '[{"id_materia":1,"nota":4.5,"avance":90},{"id_materia":2,"nota":4.0,"avance":80},{"id_materia":3,"nota":4.2,"avance":85},{"id_materia":4,"nota":4.8,"avance":95}]', 'activa', 1),
(2, 2, @id_curso, @anio_lectivo, '2026-01-12', 4.1, '[{"id_materia":1,"nota":3.8,"avance":70},{"id_materia":2,"nota":4.2,"avance":85},{"id_materia":3,"nota":3.9,"avance":75},{"id_materia":4,"nota":4.5,"avance":90}]', 'activa', 1),
(3, 3, @id_curso, @anio_lectivo, '2026-01-15', 4.4, '[{"id_materia":1,"nota":4.7,"avance":95},{"id_materia":2,"nota":4.3,"avance":90},{"id_materia":3,"nota":4.5,"avance":90},{"id_materia":4,"nota":4.1,"avance":80}]', 'activa', 1),
(4, 4, @id_curso, @anio_lectivo, '2026-01-18', 3.9, '[{"id_materia":1,"nota":3.5,"avance":60},{"id_materia":2,"nota":3.9,"avance":70},{"id_materia":3,"nota":4.0,"avance":75},{"id_materia":4,"nota":4.2,"avance":85}]', 'activa', 1),
(5, 5, @id_curso, @anio_lectivo, '2026-01-20', 4.35, '[{"id_materia":1,"nota":4.1,"avance":80},{"id_materia":2,"nota":4.4,"avance":90},{"id_materia":3,"nota":4.6,"avance":95},{"id_materia":4,"nota":4.3,"avance":85}]', 'activa', 1),
(6, 6, @id_curso, @anio_lectivo, '2026-01-22', 4.15, '[{"id_materia":1,"nota":3.9,"avance":75},{"id_materia":2,"nota":4.0,"avance":80},{"id_materia":3,"nota":4.2,"avance":85},{"id_materia":4,"nota":4.5,"avance":90}]', 'activa', 1),
(7, 7, @id_curso, @anio_lectivo, '2026-02-01', 0.0, NULL, 'activa', 1),
(8, 8, @id_curso, @anio_lectivo, '2026-02-03', 0.0, NULL, 'activa', 1),
(9, 9, @id_curso, @anio_lectivo, '2026-02-05', 0.0, NULL, 'activa', 1),
(10, 10, @id_curso, @anio_lectivo, '2026-02-07', 0.0, NULL, 'activa', 1);

-- 6. tema (orden = secuencia por materia segun id_tema; perlas_evaluacion = 25 por defecto)
INSERT INTO `tema` (`id_tema`,`id_curso`,`id_materia`,`nombre_tema`,`descripcion`,`orden`,`creado_por`,`activo`) VALUES
(1, @id_curso, 1, 'Numeros naturales', 'Conceptos y operaciones con numeros naturales.', 1, 20, 1),
(2, @id_curso, 1, 'Numeros enteros', 'Representacion y operaciones con enteros.', 2, 20, 1),
(3, @id_curso, 1, 'Fracciones', 'Representacion y operaciones con fracciones.', 3, 20, 1),
(4, @id_curso, 1, 'Numeros decimales', 'Operaciones con numeros decimales.', 4, 20, 1),
(5, @id_curso, 1, 'Porcentajes', 'Calculo y aplicacion de porcentajes.', 5, 20, 1),
(6, @id_curso, 1, 'Potenciacion', 'Propiedades de las potencias.', 6, 20, 1),
(7, @id_curso, 1, 'Radicacion', 'Raices y operaciones de radicacion.', 7, 20, 1),
(8, @id_curso, 1, 'Algebra', 'Expresiones y lenguaje algebraico.', 8, 20, 1),
(9, @id_curso, 2, 'Historia de Colombia', 'Procesos historicos de Colombia.', 1, 21, 1),
(10, @id_curso, 2, 'Historia universal', 'Principales acontecimientos mundiales.', 2, 21, 1),
(11, @id_curso, 2, 'Geografia', 'Espacio geografico y territorio.', 3, 21, 1),
(12, @id_curso, 2, 'Democracia', 'Participacion y sistemas democraticos.', 4, 21, 1),
(13, @id_curso, 2, 'Derechos humanos', 'Derechos fundamentales y convivencia.', 5, 21, 1),
(14, @id_curso, 2, 'Economia', 'Conceptos economicos basicos.', 6, 21, 1),
(15, @id_curso, 2, 'Cultura', 'Diversidad cultural y patrimonio.', 7, 21, 1),
(16, @id_curso, 3, 'La celula', 'Estructura y funcionamiento celular.', 1, 22, 1),
(17, @id_curso, 3, 'Genetica', 'Herencia y variacion biologica.', 2, 22, 1),
(18, @id_curso, 3, 'Ecosistemas', 'Relaciones entre organismos y ambiente.', 3, 22, 1),
(19, @id_curso, 3, 'Sistema digestivo', 'Procesos de digestion humana.', 4, 22, 1),
(20, @id_curso, 3, 'Sistema respiratorio', 'Funcionamiento de la respiracion.', 5, 22, 1),
(21, @id_curso, 3, 'Reproduccion', 'Reproduccion de los seres vivos.', 6, 22, 1),
(22, @id_curso, 3, 'Clasificacion biologica', 'Clasificacion de los organismos.', 7, 22, 1),
(23, @id_curso, 4, 'Comprension lectora', 'Identificacion de informacion explicita.', 1, 23, 1),
(24, @id_curso, 4, 'Idea principal', 'Reconocimiento de ideas principales.', 2, 23, 1),
(25, @id_curso, 4, 'Inferencias', 'Interpretacion de informacion implicita.', 3, 23, 1),
(26, @id_curso, 4, 'Argumentacion', 'Analisis de argumentos y opiniones.', 4, 23, 1),
(27, @id_curso, 4, 'Tipos de texto', 'Caracteristicas de diferentes textos.', 5, 23, 1);

-- 7. subtema (perlas_recompensa = 10 por defecto)
INSERT INTO `subtema` (`id_subtema`,`id_tema`,`nombre_subtema`,`descripcion`,`orden`,`creado_por`,`activo`) VALUES
(1, 1, 'Suma y resta', 'Operaciones basicas con numeros naturales.', 1, 20, 1),
(2, 2, 'Numeros negativos', 'Identificacion y uso de numeros negativos.', 1, 20, 1),
(3, 3, 'Fracciones propias', 'Identificacion de fracciones propias.', 1, 20, 1),
(4, 4, 'Suma decimal', 'Suma de numeros decimales.', 1, 20, 1),
(5, 5, 'Porcentaje de una cantidad', 'Calculo porcentual.', 1, 20, 1),
(6, 6, 'Leyes de los exponentes', 'Propiedades de potenciacion.', 1, 20, 1),
(7, 7, 'Raiz cuadrada', 'Calculo de raices cuadradas.', 1, 20, 1),
(8, 8, 'Expresiones algebraicas', 'Variables y constantes.', 1, 20, 1),
(9, 9, 'Independencia', 'Proceso de independencia colombiana.', 1, 21, 1),
(10, 10, 'Edad contemporanea', 'Acontecimientos contemporaneos.', 1, 21, 1),
(11, 11, 'Regiones naturales', 'Regiones naturales de Colombia.', 1, 21, 1),
(12, 12, 'Participacion ciudadana', 'Mecanismos de participacion.', 1, 21, 1),
(13, 13, 'Derechos fundamentales', 'Derechos constitucionales.', 1, 21, 1),
(14, 14, 'Oferta y demanda', 'Principios economicos.', 1, 21, 1),
(15, 15, 'Identidad cultural', 'Elementos de identidad cultural.', 1, 21, 1),
(16, 16, 'Partes de la celula', 'Organelos y funciones.', 1, 22, 1),
(17, 17, 'ADN', 'Estructura y funcion del ADN.', 1, 22, 1),
(18, 18, 'Cadenas alimenticias', 'Relaciones alimentarias.', 1, 22, 1),
(19, 19, 'Organos digestivos', 'Organos del sistema digestivo.', 1, 22, 1),
(20, 20, 'Intercambio gaseoso', 'Proceso de intercambio de gases.', 1, 22, 1),
(21, 21, 'Reproduccion sexual', 'Caracteristicas de la reproduccion sexual.', 1, 22, 1),
(22, 22, 'Reinos biologicos', 'Clasificacion de los seres vivos.', 1, 22, 1),
(23, 23, 'Informacion explicita', 'Localizacion de informacion textual.', 1, 23, 1),
(24, 24, 'Tema central', 'Identificacion del tema principal.', 1, 23, 1),
(25, 25, 'Informacion implicita', 'Deducciones a partir de un texto.', 1, 23, 1),
(26, 26, 'Tesis y argumentos', 'Identificacion de tesis y argumentos.', 1, 23, 1),
(27, 27, 'Texto narrativo', 'Caracteristicas del texto narrativo.', 1, 23, 1);

-- 8. biblioteca (desde contenido; Video->video, Documento->pdf, Lectura->lectura, Actividad->guia; url_recurso queda NULL)
INSERT INTO `biblioteca` (`id_biblioteca`,`id_tema`,`id_subtema`,`titulo`,`contenido_texto`,`tipo_recurso`,`creado_por`,`activo`) VALUES
(1, 1, 1, 'Aprende a sumar', 'Introduccion a la suma de numeros naturales.', 'video', 20, 1),
(2, 2, 2, 'Numeros negativos', 'Material educativo sobre numeros negativos.', 'pdf', 20, 1),
(3, 3, 3, 'Fracciones propias', 'Explicacion de las fracciones propias.', 'lectura', 20, 1),
(4, 5, 5, 'Calculo de porcentajes', 'Ejercicios practicos de porcentajes.', 'guia', 20, 1),
(5, 9, 9, 'Independencia de Colombia', 'Contenido historico sobre la independencia.', 'video', 21, 1),
(6, 11, 11, 'Regiones de Colombia', 'Estudio de las regiones naturales.', 'pdf', 21, 1),
(7, 12, 12, 'Participacion ciudadana', 'Mecanismos democraticos de participacion.', 'lectura', 21, 1),
(8, 16, 16, 'La celula', 'Introduccion a la estructura celular.', 'video', 22, 1),
(9, 17, 17, 'El ADN', 'Material sobre genetica y ADN.', 'pdf', 22, 1),
(10, 18, 18, 'Cadenas alimenticias', 'Explicacion de las relaciones alimentarias.', 'guia', 22, 1),
(11, 20, 20, 'Sistema respiratorio', 'Funcionamiento del sistema respiratorio.', 'video', 22, 1),
(12, 23, 23, 'Comprension lectora', 'Ejercicios de comprension textual.', 'guia', 23, 1),
(13, 24, 24, 'Idea principal', 'Como identificar la idea principal.', 'lectura', 23, 1),
(14, 25, 25, 'Inferencias', 'Ejercicios de interpretacion textual.', 'guia', 23, 1),
(15, 27, 27, 'Textos narrativos', 'Caracteristicas de los textos narrativos.', 'pdf', 23, 1);

-- 9. pregunta (opciones A-D en el orden de id_opcion; explicacion generada a partir de la opcion correcta;
--    bloque_pool = 1; la 'dificultad' del esquema viejo no tiene columna equivalente)
INSERT INTO `pregunta` (`id_pregunta`,`id_curso`,`id_materia`,`id_tema`,`id_subtema`,`uso`,`bloque_pool`,`enunciado`,`opcion_a`,`opcion_b`,`opcion_c`,`opcion_d`,`respuesta_correcta`,`explicacion`,`creado_por`,`activo`) VALUES
(1, @id_curso, 1, 1, 1, 'subtema', 1, '¿Cuanto es 15 + 25?', '30', '40', '45', '50', 'B', 'La respuesta correcta es: 40.', 20, 1),
(2, @id_curso, 1, 1, 1, 'subtema', 1, '¿Cuanto es 100 / 4?', '20', '25', '30', '40', 'B', 'La respuesta correcta es: 25.', 20, 1),
(3, @id_curso, 1, 5, 5, 'subtema', 1, '¿Cuanto es el 20% de 200?', '20', '40', '60', '80', 'B', 'La respuesta correcta es: 40.', 20, 1),
(4, @id_curso, 2, 9, 9, 'subtema', 1, '¿En que año se declaro la independencia de Colombia?', '1810', '1819', '1821', '1900', 'A', 'La respuesta correcta es: 1810.', 21, 1),
(5, @id_curso, 3, 16, 16, 'subtema', 1, '¿Cual es la unidad basica de los seres vivos?', 'El tejido', 'La celula', 'El organo', 'El sistema', 'B', 'La respuesta correcta es: La celula.', 22, 1),
(6, @id_curso, 3, 16, 16, 'subtema', 1, '¿Que organelo celular produce energia?', 'Mitocondria', 'Ribosoma', 'Nucleo', 'Membrana', 'A', 'La respuesta correcta es: Mitocondria.', 22, 1),
(7, @id_curso, 3, 20, 20, 'subtema', 1, '¿Que organo permite el intercambio de gases?', 'Pulmones', 'Estomago', 'Higado', 'Rinones', 'A', 'La respuesta correcta es: Pulmones.', 22, 1),
(8, @id_curso, 4, 24, 24, 'subtema', 1, '¿Que es la idea principal de un texto?', 'La informacion mas importante del texto', 'Una palabra desconocida', 'El titulo solamente', 'Una opinion personal', 'A', 'La respuesta correcta es: La informacion mas importante del texto.', 23, 1),
(9, @id_curso, 1, 3, 3, 'subtema', 1, '¿Que es una fraccion equivalente?', 'Una fraccion que representa el mismo valor', 'Una fraccion negativa', 'Una fraccion sin denominador', 'Una multiplicacion', 'A', 'La respuesta correcta es: Una fraccion que representa el mismo valor.', 20, 1),
(10, @id_curso, 3, 17, 17, 'subtema', 1, '¿Que molecula contiene la informacion genetica?', 'ADN', 'Agua', 'Glucosa', 'Oxigeno', 'A', 'La respuesta correcta es: ADN.', 22, 1),
(11, @id_curso, 2, 12, 12, 'subtema', 1, '¿Que mecanismo permite elegir representantes?', 'El voto', 'La lectura', 'La escritura', 'La observacion', 'A', 'La respuesta correcta es: El voto.', 21, 1),
(12, @id_curso, 4, 25, 25, 'subtema', 1, '¿Que es una inferencia en la lectura?', 'Una conclusion obtenida a partir de pistas del texto', 'Copiar una frase literalmente', 'Leer solamente el titulo', 'Cambiar el tema del texto', 'A', 'La respuesta correcta es: Una conclusion obtenida a partir de pistas del texto.', 23, 1);

-- NO MIGRADOS (sin equivalente en el esquema nuevo): suscripcion, login (ya cubierto por usuario),
-- tipo_pregunta, evaluacion y preguntas_evaluacion (no tienen matricula ni tema asociados).

COMMIT;

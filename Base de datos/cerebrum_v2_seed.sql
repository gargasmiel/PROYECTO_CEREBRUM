-- =============================================================================
-- CEREBRUM - Script Seeder Maestro v2.0 (SSOT)
-- Compatible con: cerebrum_v2.sql (40 tablas, MySQL 8.x, utf8mb4_unicode_ci)
--
-- Credenciales de prueba (contrasenas en bcryptjs costo 10):
--   1. Admin:                    admin@cerebrum.edu.co           / CerebrumAdmin2026*
--   2. Academia:                 contacto@academiademo.edu.co    / CerebrumAcad2026*
--   3. Profesor:                 profesor@academiademo.edu.co    / CerebrumProf2026*
--   4. Estudiante Independiente: estudiante.indep@cerebrum.edu.co / CerebrumEst2026*
--   5. Estudiante Institucional: estudiante.acad@academiademo.edu.co / CerebrumEst2026*
-- =============================================================================

USE `cerebrum`;
SET NAMES utf8mb4;

START TRANSACTION;

-- 0. Catalogo RBAC: roles, permisos y matriz rol_permiso
INSERT INTO `rol` (`id_rol`, `codigo`, `nombre`, `descripcion`, `activo`) VALUES
  (1, 'admin', 'Administrador', 'Gestion global de plataforma, usuarios, materias base, pagos y moderacion.', 1),
  (2, 'academia', 'Academia', 'Gestion institucional, docentes, matriculas y aprobacion editorial de su academia.', 1),
  (3, 'profesor', 'Profesor', 'Creacion y edicion de contenidos y preguntas mediante flujo editorial 2A.', 1),
  (4, 'estudiante', 'Estudiante', 'Acceso a diagnostico, evaluaciones progresivas 1A, creditos, perlas y cosmeticos.', 1);

INSERT INTO `permiso` (`id_permiso`, `codigo`, `nombre`, `modulo`, `descripcion`, `activo`) VALUES
  (1, 'usuarios.gestionar', 'Gestionar usuarios y cuentas', 'usuarios', 'Crear, consultar, bloquear y desactivar logicamente cuentas.', 1),
  (2, 'academias.licencias', 'Gestionar academias y licencias', 'institucional', 'Administrar academias cliente, licencias y cupos.', 1),
  (3, 'matriculas.gestionar', 'Gestionar matriculas institucionales', 'academico', 'Matricular estudiantes afiliados y asignar materias.', 1),
  (4, 'profesores.asignar', 'Asignar profesores a materias', 'academico', 'Vincular docentes 1:N y asignar materias N:M.', 1),
  (5, 'contenidos.proponer', 'Proponer contenidos y preguntas', 'editorial', 'Crear temas, subtemas, niveles, recursos y preguntas.', 1),
  (6, 'editorial.aprobar', 'Aprobar o rechazar borradores', 'editorial', 'Dictaminar solicitudes en revision_publicacion.', 1),
  (7, 'evaluaciones.presentar', 'Presentar diagnostico y niveles', 'evaluacion', 'Realizar encuesta global e intentos de nivel.', 1),
  (8, 'gamificacion.canjear', 'Canjear perlas y logros', 'gamificacion', 'Consultar saldos y adquirir cosmeticos con perlas.', 1),
  (9, 'pagos.validar', 'Validar pagos y transferencias', 'pagos', 'Aprobar o rechazar comprobantes de pago.', 1),
  (10, 'reportes.consultar', 'Consultar estadisticas y reportes', 'analitica', 'Visualizar metricas y reportes segun alcance del rol.', 1);

INSERT INTO `rol_permiso` (`id_rol`, `id_permiso`, `activo`) VALUES
  (1, 1, 1), (1, 2, 1), (1, 5, 1), (1, 6, 1), (1, 9, 1), (1, 10, 1),
  (2, 3, 1), (2, 4, 1), (2, 5, 1), (2, 6, 1), (2, 10, 1),
  (3, 5, 1), (3, 10, 1),
  (4, 7, 1), (4, 8, 1), (4, 10, 1);

-- 1. Usuarios base (4 roles vinculados a tabla rol)
INSERT INTO `usuario` (`id_usuario`, `id_rol`, `primer_nombre`, `segundo_nombre`, `primer_apellido`, `segundo_apellido`, `correo`, `contrasena_hash`, `rol`, `correo_verificado`, `intentos_fallidos`, `bloqueado`, `activo`) VALUES
  (1, 1, 'Laura', 'Camila', 'Mendoza', 'Ruiz', 'admin@cerebrum.edu.co', '$2b$10$CfKvowdeYWOU33BdBTlp3.RQv1FIyy0Dao12/w/3DI9eQPYi3GjlS', 'admin', 1, 0, 0, 1),
  (2, 2, 'Academia', NULL, 'Cerebrum', 'Demo', 'contacto@academiademo.edu.co', '$2b$10$qPTQTzxlsfyY1q7GeJccUOxCquiIwPCCvrZ6DkaWsg3hcTWnCgTki', 'academia', 1, 0, 0, 1),
  (3, 3, 'Carlos', 'Eduardo', 'Pardo', 'Gomez', 'profesor@academiademo.edu.co', '$2b$10$Pw86WTZyvQ8gqrs2oXzAWePb1/QZCygPGSqPy0DPYsFRi8qJCHIIS', 'profesor', 1, 0, 0, 1),
  (4, 4, 'Sofia', 'Valentina', 'Rojas', 'Diaz', 'estudiante.indep@cerebrum.edu.co', '$2b$10$u9B/3HgwYcrsZHULIhd6qOir/2vbjVyA58bEO5pYbpgGiCEWsp9v6', 'estudiante', 1, 0, 0, 1),
  (5, 4, 'Mateo', 'Alejandro', 'Silva', 'Castro', 'estudiante.acad@academiademo.edu.co', '$2b$10$wQnQ.6Cuat7UkSpYkuHKleT/qVqNYtJ2OXNFTmX4c09fgx3b9BANu', 'estudiante', 1, 0, 0, 1);

-- 2. Academia, Profesor y Estudiantes
INSERT INTO `academia` (`id_academia`, `id_usuario`, `nombre`, `nit`, `direccion`, `activo`) VALUES
  (1, 2, 'Academia Cerebrum Demo', '900123456-7', 'Calle 72 # 10-34, Bogota D.C.', 1);

INSERT INTO `profesor` (`id_profesor`, `id_usuario`, `id_academia`, `tipo_documento`, `numero_documento`, `telefono`, `especialidad`, `activo`) VALUES
  (1, 3, 1, 'CC', '1020456789', '3004567890', 'Matematicas', 1);

INSERT INTO `estudiante` (`id_estudiante`, `id_usuario`, `id_academia`, `tipo_documento`, `numero_documento`, `telefono`, `creditos_disponibles`, `perlas_disponibles`, `racha_actual`, `activo`) VALUES
  (1, 4, NULL, 'TI', '1032987654', '3112223344', 20, 0, 0, 1),
  (2, 5, 1, 'TI', '1032987655', '3125556677', 0, 0, 0, 1);

-- 3. Cuatro materias base globales (id_academia = NULL)
INSERT INTO `materia` (`id_materia`, `id_academia`, `nombre`, `descripcion`, `activo`) VALUES
  (1, NULL, 'Matematicas', 'Razonamiento cuantitativo, algebra, geometria, funciones y probabilidad.', 1),
  (2, NULL, 'Ciencias Sociales', 'Historia, geografia, constitucion politica, economia y competencias ciudadanas.', 1),
  (3, NULL, 'Biologia', 'Biologia celular, genetica, evolucion, fisiologia y ecologia de ecosistemas.', 1),
  (4, NULL, 'Lectura Critica', 'Comprension literal, inferencial y critica de textos continuos y discontinuos.', 1);

-- 4. Asignacion docente y matricula institucional
INSERT INTO `profesor_materia` (`id_profesor_materia`, `id_profesor`, `id_materia`, `es_otra_area`, `autorizado_por`, `activo`) VALUES
  (1, 1, 1, 0, 2, 1);

INSERT INTO `matricula` (`id_matricula`, `id_estudiante`, `id_academia`, `estado`, `activo`) VALUES
  (1, 2, 1, 'activa', 1);

INSERT INTO `matricula_materia` (`id_matricula`, `id_materia`, `avance_porcentaje`, `activo`) VALUES
  (1, 1, 0.00, 1),
  (1, 2, 0.00, 1),
  (1, 3, 0.00, 1),
  (1, 4, 0.00, 1);

-- 5. Estructura curricular aprobada en Matematicas + recursos + progreso inicial
INSERT INTO `tema` (`id_tema`, `id_materia`, `nombre_tema`, `introduccion_contenido`, `orden`, `estado_aprobacion`, `creado_por`, `activo`) VALUES
  (1, 1, 'Fundamentos de Algebra y Ecuaciones', 'Bienvenido al primer tema de Matematicas. Antes de presentar el Nivel 1 debes comprender que una ecuacion lineal establece una igualdad entre dos expresiones algebraicas de grado uno y que una proporcion relaciona dos razones equivalentes. Repasa el principio de equivalencia: toda operacion aplicada a un miembro de la igualdad debe aplicarse al otro para conservar el equilibrio.', 1, 'aprobado', 1, 1),
  (2, 1, 'Funciones y Relaciones', 'En este segundo tema analizaras la nocion de funcion como regla de correspondencia unica entre un dominio y un codominio, junto con su representacion tabular, grafica y algebraica.', 2, 'aprobado', 1, 1);

INSERT INTO `subtema` (`id_subtema`, `id_tema`, `nombre_subtema`, `descripcion`, `orden`, `estado_aprobacion`, `creado_por`, `activo`) VALUES
  (1, 1, 'Ecuaciones Lineales y Proporcionalidad', 'Despeje de incognitas de primer grado, razones, proporciones directas e inversas y modelado de problemas cotidianos.', 1, 'aprobado', 1, 1);

INSERT INTO `nivel` (`id_nivel`, `id_subtema`, `nombre_nivel`, `orden`, `estado_aprobacion`, `creado_por`, `activo`) VALUES
  (1, 1, 'Nivel 1 - Fundamentos Operativos', 1, 'aprobado', 1, 1),
  (2, 1, 'Nivel 2 - Aplicacion y Modelado', 2, 'aprobado', 1, 1);

INSERT INTO `recurso_subtema` (`id_recurso`, `id_subtema`, `titulo`, `tipo_recurso`, `url_recurso`, `descripcion`, `estado_aprobacion`, `creado_por`, `activo`) VALUES
  (1, 1, 'Guia visual de despeje de ecuaciones lineales', 'lectura', '/recursos/matematicas/tema1/guia-ecuaciones-lineales.pdf', 'Resumen paso a paso con ejemplos resueltos de ecuaciones con parentesis y fracciones.', 'aprobado', 3, 1),
  (2, 1, 'Video explicativo: Proporcionalidad directa e inversa', 'video', 'https://recursos.cerebrum.edu.co/videos/proporcionalidad-basica', 'Explicacion guiada sobre regla de tres simple y compuesta.', 'aprobado', 3, 1);

INSERT INTO `biblioteca_recurso` (`id_biblioteca`, `id_academia`, `id_materia`, `titulo`, `categoria`, `tipo_recurso`, `url_recurso`, `descripcion`, `creado_por`, `activo`) VALUES
  (1, NULL, 1, 'Formulario Maestro de Algebra Basica', 'Formularios', 'pdf', '/biblioteca/global/formulario-algebra.pdf', 'Compendio de propiedades algebraicas, productos notables y proporciones.', 1, 1),
  (2, NULL, 4, 'Manual de Estrategias de Lectura Critica', 'Guias de Estudio', 'lectura', '/biblioteca/global/manual-lectura-critica.pdf', 'Tecnicas para identificar tesis, argumentos y conectores logicos.', 1, 1);

INSERT INTO `progreso_tema` (`id_estudiante`, `id_tema`, `intro_vista`, `desbloqueado`, `aprobado`) VALUES
  (1, 1, 0, 1, 0),
  (2, 1, 0, 1, 0);

-- 6. Tipos de pregunta
INSERT INTO `tipo_pregunta` (`id_tipo_pregunta`, `nombre_tipo`, `descripcion`, `activo`) VALUES
  (1, 'Seleccion multiple unica respuesta', 'Cuatro opciones donde exactamente una es correcta.', 1),
  (2, 'Verdadero o falso', 'Evaluacion de veracidad con justificacion conceptual.', 1),
  (3, 'Comprension e interpretacion', 'Analisis aplicado de situaciones problema y modelado.', 1);

-- 7. Banco completo Nivel 1: 30 preguntas (3 bloques x 10: 9 facil, 9 medio, 12 dificil)
INSERT INTO `pregunta` (`id_pregunta`, `id_nivel`, `id_tipo_pregunta`, `enunciado`, `dificultad`, `bloque_pool`, `explicacion_basica`, `explicacion_ampliada`, `creado_por`, `estado_aprobacion`, `activo`) VALUES
  (1, 1, 1, 'Resuelve la ecuacion lineal 3x + 6 = 21. Cual es el valor de x?', 'facil', 1, 'Resta 6 en ambos lados para obtener 3x = 15 y divide entre 3 para hallar x = 5.', 'Paso 1: 3x + 6 - 6 = 21 - 6, lo que simplifica a 3x = 15. Paso 2: x = 15 / 3 = 5. Comprobacion: 3(5) + 6 = 15 + 6 = 21.', 3, 'aprobado', 1),
  (2, 1, 1, 'Si 4 cuadernos cuestan $24.000 COP, cuanto cuestan 7 cuadernos al mismo precio unitario?', 'facil', 1, 'Cada cuaderno cuesta 24.000 / 4 = 6.000 COP; por 7 cuadernos se pagan 42.000 COP.', 'Es una proporcion directa: precio unitario k = 24.000 / 4 = 6.000 COP. Total = 7 * 6.000 = 42.000 COP.', 3, 'aprobado', 1),
  (3, 1, 2, 'Determina si la siguiente afirmacion es verdadera o falsa: la solucion de 5x - 10 = 0 es x = 2.', 'facil', 1, 'Al despejar 5x = 10 resulta x = 2, por lo tanto la afirmacion es verdadera.', 'Sumamos 10 en ambos miembros: 5x = 10. Dividimos por 5: x = 2. Sustituyendo: 5(2) - 10 = 0, identidad exacta.', 3, 'aprobado', 1),
  (4, 1, 1, 'Encuentra el valor de x en la ecuacion 2(x - 3) + 4 = 3x - 5.', 'medio', 1, 'Al expandir 2x - 6 + 4 = 3x - 5 se obtiene 2x - 2 = 3x - 5, de donde x = 3.', 'Paso 1: 2x - 6 + 4 = 3x - 5 => 2x - 2 = 3x - 5. Paso 2: -2 + 5 = 3x - 2x => x = 3. Verificacion: 2(0)+4=4 y 3(3)-5=4.', 3, 'aprobado', 1),
  (5, 1, 1, 'En un curso hay 36 estudiantes y la razon entre mujeres y hombres es 5 : 4. Cuantas mujeres hay?', 'medio', 1, 'La suma de partes es 5 + 4 = 9; cada parte equivale a 36 / 9 = 4, asi que hay 5 * 4 = 20 mujeres.', 'Sea 5k mujeres y 4k hombres. 5k + 4k = 36 => 9k = 36 => k = 4. Mujeres = 5(4) = 20 y hombres = 4(4) = 16.', 3, 'aprobado', 1),
  (6, 1, 3, 'Un tanque se llena a razon constante de 12 litros por minuto. Si ya contiene 45 litros, cuantos minutos adicionales tarda en llegar a 141 litros?', 'medio', 1, 'Faltan 141 - 45 = 96 litros; a 12 litros/minuto toma 96 / 12 = 8 minutos.', 'Modelo lineal: 45 + 12t = 141. Despejando: 12t = 141 - 45 = 96, entonces t = 96 / 12 = 8 minutos.', 3, 'aprobado', 1),
  (7, 1, 1, 'Resuelve la ecuacion con fracciones (x + 2)/3 - (x - 1)/4 = 2.', 'dificil', 1, 'Multiplica toda la ecuacion por 12 para eliminar denominadores: 4(x + 2) - 3(x - 1) = 24, obteniendo x = 13.', 'MCM(3,4) = 12. 4(x + 2) - 3(x - 1) = 24 => 4x + 8 - 3x + 3 = 24 => x + 11 = 24 => x = 13. Prueba: 15/3 - 12/4 = 5 - 3 = 2.', 3, 'aprobado', 1),
  (8, 1, 3, 'Dos ciclistas parten de ciudades separadas 210 km avanzando uno hacia el otro a 18 km/h y 24 km/h. En cuantas horas se encuentran?', 'dificil', 1, 'Sus velocidades se suman: 18 + 24 = 42 km/h; el encuentro ocurre en 210 / 42 = 5 horas.', 'Ecuacion de encuentro: 18t + 24t = 210 => 42t = 210 => t = 210 / 42 = 5 horas. Recorren 90 km y 120 km.', 3, 'aprobado', 1),
  (9, 1, 1, 'Si 3 maquinas imprimen 1.200 folletos en 4 horas, cuantas horas tardaran 5 maquinas iguales en imprimir 3.000 folletos?', 'dificil', 1, 'Cada maquina produce 100 folletos/hora; 5 maquinas producen 500 folletos/hora y requieren 3.000 / 500 = 6 horas.', 'Regla de tres compuesta: tasa por maquina = 1.200 / (3 * 4) = 100 folletos/h. Con 5 maquinas: 500 folletos/h. Tiempo = 3.000 / 500 = 6 h.', 3, 'aprobado', 1),
  (10, 1, 3, 'La edad actual de Ana es el triple de la de Luis. Dentro de 10 anos, la edad de Ana sera el doble de la de Luis. Cuantos anos tiene Luis hoy?', 'dificil', 1, 'Plantea 3L + 10 = 2(L + 10), de donde 3L + 10 = 2L + 20 y resulta L = 10 anos.', 'Hoy: Luis = L, Ana = 3L. En 10 anos: Luis = L + 10, Ana = 3L + 10. Condicion: 3L + 10 = 2(L + 10) => L = 10 (Ana tiene 30).', 3, 'aprobado', 1),
  (11, 1, 1, 'Que valor de y satisface la ecuacion 7y - 4 = 3y + 12?', 'facil', 2, 'Agrupa terminos: 7y - 3y = 12 + 4 => 4y = 16 => y = 4.', 'Restamos 3y y sumamos 4 a ambos lados: 4y = 16, por tanto y = 16 / 4 = 4.', 3, 'aprobado', 1),
  (12, 1, 1, 'En un mapa a escala 1 : 50.000, una distancia de 4 cm equivale en la realidad a:', 'facil', 2, '4 * 50.000 cm = 200.000 cm; dividiendo entre 100.000 cm/km se obtiene 2 km.', '1 km = 1.000 m = 100.000 cm. Distancia real = 4 * 50.000 = 200.000 cm = 2.000 m = 2 km.', 3, 'aprobado', 1),
  (13, 1, 2, 'Verdadero o falso: si a/b = c/d con b y d distintos de cero, entonces siempre se cumple a*d = b*c.', 'facil', 2, 'Es la propiedad fundamental de las proporciones (producto cruzado igual), por tanto es verdadero.', 'Multiplicando ambos miembros de a/b = c/d por bd != 0 se cancelan denominadores y se obtiene ad = bc.', 3, 'aprobado', 1),
  (14, 1, 1, 'Un producto cuesta $85.000 COP despues de aplicar un descuento del 15%. Cual era su precio original?', 'medio', 2, 'El precio pagado corresponde al 85% del original: 85.000 / 0,85 = $100.000 COP.', 'Sea P el precio original. 0,85P = 85.000 => P = 85.000 / 0,85 = 100.000 COP.', 3, 'aprobado', 1),
  (15, 1, 1, 'Despeja m de la ecuacion 4(2m - 1) - 3(m + 2) = 5.', 'medio', 2, 'Desarrollando: 8m - 4 - 3m - 6 = 5 => 5m - 10 = 5 => 5m = 15 => m = 3.', 'Distribucion: 8m - 4 - 3m - 6 = 5. Agrupacion: 5m - 10 = 5. Suma 10: 5m = 15. Divide entre 5: m = 3.', 3, 'aprobado', 1),
  (16, 1, 3, 'La suma de tres numeros enteros pares consecutivos es 78. Cual es el numero mayor?', 'medio', 2, 'Planteando n + (n+2) + (n+4) = 78 resulta 3n + 6 = 78, n = 24, y el mayor es 28.', 'Los pares son 24, 26 y 28. Verificacion: 24 + 26 + 28 = 78. El mayor de los tres es 28.', 3, 'aprobado', 1),
  (17, 1, 1, 'Resuelve para x: (x + 3)/5 + (x + 2)/2 = 3.', 'dificil', 2, 'Multiplica por 10: 2(x + 3) + 5(x + 2) = 30 => 7x + 16 = 30 => 7x = 14 => x = 2.', 'MCM(5,2) = 10. 2x + 6 + 5x + 10 = 30 => 7x + 16 = 30 => 7x = 14 => x = 2. Prueba: 5/5 + 4/2 = 1 + 2 = 3.', 3, 'aprobado', 1),
  (18, 1, 3, 'Cuantos litros de solucion salina al 20% deben mezclarse con 10 litros al 50% para obtener una mezcla al 30%?', 'dificil', 2, '0,20x + 0,50(10) = 0,30(x + 10) => 0,20x + 5 = 0,30x + 3 => 2 = 0,10x => x = 20 litros.', 'Balance de sal pura: 0,2x + 5 = 0,3x + 3. Restando 0,2x y 3: 2 = 0,1x, de donde x = 20 litros.', 3, 'aprobado', 1),
  (19, 1, 1, 'En una proporcion inversa, 6 obreros construyen un muro en 15 dias. Si luego de 5 dias de trabajo se retiran 2 obreros, cuantos dias adicionales tardaran los restantes en terminar?', 'dificil', 2, 'Trabajo total = 6 * 15 = 90 jornales. En 5 dias completaron 30 jornales; quedan 60 jornales para 4 obreros = 15 dias.', 'Jornales totales = 90. Realizados en 5 dias por 6 obreros = 30. Restantes = 60 jornales. Con 4 obreros: 60 / 4 = 15 dias adicionales.', 3, 'aprobado', 1),
  (20, 1, 3, 'Un padre reparte $520.000 COP entre sus tres hijos de forma directamente proporcional a sus edades: 4, 6 y 10 anos. Cuanto recibe el hijo mayor?', 'dificil', 2, 'Suma de edades = 4 + 6 + 10 = 20. El mayor recibe (10/20) = 50% de $520.000 = $260.000 COP.', 'Constante k = 520.000 / 20 = 26.000 por ano de edad. Hijo de 10 anos recibe 10 * 26.000 = $260.000 COP.', 3, 'aprobado', 1),
  (21, 1, 1, 'Cual es la solucion de la ecuacion x/4 + 3 = 8?', 'facil', 3, 'Resta 3 para tener x/4 = 5 y multiplica por 4 para obtener x = 20.', 'x/4 = 8 - 3 = 5; multiplicando por 4 resulta x = 20. Comprobacion: 20/4 + 3 = 5 + 3 = 8.', 3, 'aprobado', 1),
  (22, 1, 1, 'Si 2 kg de manzanas valen $9.000 COP, cuanto valen 5 kg al mismo precio?', 'facil', 3, 'El precio por kg es $4.500 COP; por 5 kg se pagan 5 * 4.500 = $22.500 COP.', 'Proporcion directa: 9.000 / 2 = 4.500 COP/kg. Total = 5 * 4.500 = 22.500 COP.', 3, 'aprobado', 1),
  (23, 1, 2, 'Verdadero o falso: en una relacion inversamente proporcional entre dos magnitudes positivas, al duplicar una de ellas la otra se reduce a la mitad.', 'facil', 3, 'Como el producto x*y = k es constante, si x se multiplica por 2 entonces y debe dividirse por 2.', 'Si x1 * y1 = k y x2 = 2*x1, entonces (2*x1) * y2 = k = x1 * y1, por lo tanto y2 = y1 / 2.', 3, 'aprobado', 1),
  (24, 1, 1, 'Resuelve la proporcion (x + 1) / 6 = (2x - 3) / 9.', 'medio', 3, 'Producto cruzado: 9(x + 1) = 6(2x - 3) => 9x + 9 = 12x - 18 => 27 = 3x => x = 9.', '9x + 9 = 12x - 18 => 9 + 18 = 12x - 9x => 27 = 3x => x = 9. Prueba: 10/6 = 15/9 = 5/3.', 3, 'aprobado', 1),
  (25, 1, 1, 'El perimetro de un rectangulo mide 54 cm y su largo mide 5 cm mas que su ancho. Cuanto mide el ancho?', 'medio', 3, '2a + 2(a + 5) = 54 => 4a + 10 = 54 => 4a = 44 => a = 11 cm.', 'Ancho = a, largo = a + 5. Perimetro = 2(a + a + 5) = 4a + 10 = 54 => a = 11 cm (largo = 16 cm).', 3, 'aprobado', 1),
  (26, 1, 3, 'En un examen de 40 preguntas cada acierto suma 3 puntos y cada error resta 1 punto. Si un estudiante respondio todas y obtuvo 88 puntos, cuantas respondio bien?', 'medio', 3, '3c - (40 - c) = 88 => 4c - 40 = 88 => 4c = 128 => c = 32 aciertos.', 'Sea c el numero de aciertos y 40 - c los errores: 3c - 1(40 - c) = 88 => 4c = 128 => c = 32 (y 8 errores).', 3, 'aprobado', 1),
  (27, 1, 1, 'Halla el valor de k para que la ecuacion 3(x - 2) + k = 2(x + 5) - 1 tenga solucion x = 4.', 'dificil', 3, 'Sustituye x = 4: 3(2) + k = 2(9) - 1 => 6 + k = 17 => k = 11.', 'Evaluando en x = 4: lado izquierdo = 3(4 - 2) + k = 6 + k; lado derecho = 2(4 + 5) - 1 = 17. Entonces k = 17 - 6 = 11.', 3, 'aprobado', 1),
  (28, 1, 3, 'Un grifo A llena una piscina en 6 horas y un grifo B la llena en 12 horas. Si ambos se abren juntos, en cuantas horas llenan la piscina?', 'dificil', 3, 'Sumando caudales: 1/6 + 1/12 = 3/12 = 1/4 de piscina por hora, asi que tardan 4 horas.', 'Ecuacion de trabajo conjunto: t/6 + t/12 = 1 => (2t + t)/12 = 1 => 3t = 12 => t = 4 horas.', 3, 'aprobado', 1),
  (29, 1, 1, 'Si (3x - 2)/4 - (2x + 1)/3 = 1/6, cual es el valor de x?', 'dificil', 3, 'Multiplica por 12: 3(3x - 2) - 4(2x + 1) = 2 => 9x - 6 - 8x - 4 = 2 => x - 10 = 2 => x = 12.', 'MCM(4,3,6) = 12. 9x - 6 - 8x - 4 = 2 => x - 10 = 2 => x = 12. Prueba: 34/4 - 25/3 = 17/2 - 25/3 = 1/6.', 3, 'aprobado', 1),
  (30, 1, 3, 'Una empresa reparte una bonificacion inversamente proporcional a las faltas anuales de dos empleados (2 faltas y 3 faltas). Si el monto total es $1.500.000 COP, cuanto recibe quien tuvo 2 faltas?', 'dificil', 3, 'Inversamente proporcional a 2 y 3 equivale a directamente proporcional a 1/2 y 1/3 (razon 3 : 2); recibe (3/5) de 1.500.000 = $900.000 COP.', 'k/2 + k/3 = 1.500.000 => (5/6)k = 1.500.000 => k = 1.800.000. Quien tuvo 2 faltas recibe 1.800.000 / 2 = $900.000 COP.', 3, 'aprobado', 1);

-- 120 opciones de respuesta para las 30 preguntas de Nivel 1 (1 correcta por pregunta)
INSERT INTO `opcion_respuesta` (`id_opcion`, `id_pregunta`, `texto_opcion`, `es_correcta`, `activo`) VALUES
  (1, 1, '3', 0, 1),
  (2, 1, '5', 1, 1),
  (3, 1, '7', 0, 1),
  (4, 1, '9', 0, 1),
  (5, 2, '$36.000 COP', 0, 1),
  (6, 2, '$40.000 COP', 0, 1),
  (7, 2, '$42.000 COP', 1, 1),
  (8, 2, '$48.000 COP', 0, 1),
  (9, 3, 'Verdadero', 1, 1),
  (10, 3, 'Falso', 0, 1),
  (11, 3, 'No tiene solucion real', 0, 1),
  (12, 3, 'Tiene infinitas soluciones', 0, 1),
  (13, 4, '-3', 0, 1),
  (14, 4, '1', 0, 1),
  (15, 4, '3', 1, 1),
  (16, 4, '7', 0, 1),
  (17, 5, '16', 0, 1),
  (18, 5, '18', 0, 1),
  (19, 5, '20', 1, 1),
  (20, 5, '24', 0, 1),
  (21, 6, '6 minutos', 0, 1),
  (22, 6, '8 minutos', 1, 1),
  (23, 6, '10 minutos', 0, 1),
  (24, 6, '12 minutos', 0, 1),
  (25, 7, '11', 0, 1),
  (26, 7, '13', 1, 1),
  (27, 7, '15', 0, 1),
  (28, 7, '17', 0, 1),
  (29, 8, '4 horas', 0, 1),
  (30, 8, '4,5 horas', 0, 1),
  (31, 8, '5 horas', 1, 1),
  (32, 8, '6 horas', 0, 1),
  (33, 9, '4 horas', 0, 1),
  (34, 9, '5 horas', 0, 1),
  (35, 9, '6 horas', 1, 1),
  (36, 9, '7 horas', 0, 1),
  (37, 10, '8 anos', 0, 1),
  (38, 10, '10 anos', 1, 1),
  (39, 10, '12 anos', 0, 1),
  (40, 10, '15 anos', 0, 1),
  (41, 11, '2', 0, 1),
  (42, 11, '3', 0, 1),
  (43, 11, '4', 1, 1),
  (44, 11, '5', 0, 1),
  (45, 12, '0,5 km', 0, 1),
  (46, 12, '2 km', 1, 1),
  (47, 12, '4 km', 0, 1),
  (48, 12, '20 km', 0, 1),
  (49, 13, 'Verdadero', 1, 1),
  (50, 13, 'Falso', 0, 1),
  (51, 13, 'Solo si a = c', 0, 1),
  (52, 13, 'Solo si b = d', 0, 1),
  (53, 14, '$97.750 COP', 0, 1),
  (54, 14, '$100.000 COP', 1, 1),
  (55, 14, '$102.000 COP', 0, 1),
  (56, 14, '$105.000 COP', 0, 1),
  (57, 15, '1', 0, 1),
  (58, 15, '2', 0, 1),
  (59, 15, '3', 1, 1),
  (60, 15, '4', 0, 1),
  (61, 16, '24', 0, 1),
  (62, 16, '26', 0, 1),
  (63, 16, '28', 1, 1),
  (64, 16, '30', 0, 1),
  (65, 17, '1', 0, 1),
  (66, 17, '2', 1, 1),
  (67, 17, '3', 0, 1),
  (68, 17, '4', 0, 1),
  (69, 18, '15 litros', 0, 1),
  (70, 18, '20 litros', 1, 1),
  (71, 18, '25 litros', 0, 1),
  (72, 18, '30 litros', 0, 1),
  (73, 19, '12 dias', 0, 1),
  (74, 19, '15 dias', 1, 1),
  (75, 19, '18 dias', 0, 1),
  (76, 19, '20 dias', 0, 1),
  (77, 20, '$208.000 COP', 0, 1),
  (78, 20, '$240.000 COP', 0, 1),
  (79, 20, '$260.000 COP', 1, 1),
  (80, 20, '$300.000 COP', 0, 1),
  (81, 21, '12', 0, 1),
  (82, 21, '16', 0, 1),
  (83, 21, '20', 1, 1),
  (84, 21, '24', 0, 1),
  (85, 22, '$18.000 COP', 0, 1),
  (86, 22, '$20.000 COP', 0, 1),
  (87, 22, '$22.500 COP', 1, 1),
  (88, 22, '$25.000 COP', 0, 1),
  (89, 23, 'Verdadero', 1, 1),
  (90, 23, 'Falso', 0, 1),
  (91, 23, 'Solo si su suma es constante', 0, 1),
  (92, 23, 'Depende del signo del cociente', 0, 1),
  (93, 24, '3', 0, 1),
  (94, 24, '6', 0, 1),
  (95, 24, '9', 1, 1),
  (96, 24, '12', 0, 1),
  (97, 25, '9 cm', 0, 1),
  (98, 25, '11 cm', 1, 1),
  (99, 25, '13 cm', 0, 1),
  (100, 25, '16 cm', 0, 1),
  (101, 26, '30', 0, 1),
  (102, 26, '32', 1, 1),
  (103, 26, '34', 0, 1),
  (104, 26, '36', 0, 1),
  (105, 27, '9', 0, 1),
  (106, 27, '11', 1, 1),
  (107, 27, '13', 0, 1),
  (108, 27, '15', 0, 1),
  (109, 28, '3 horas', 0, 1),
  (110, 28, '4 horas', 1, 1),
  (111, 28, '4,5 horas', 0, 1),
  (112, 28, '5 horas', 0, 1),
  (113, 29, '8', 0, 1),
  (114, 29, '10', 0, 1),
  (115, 29, '12', 1, 1),
  (116, 29, '14', 0, 1),
  (117, 30, '$600.000 COP', 0, 1),
  (118, 30, '$750.000 COP', 0, 1),
  (119, 30, '$900.000 COP', 1, 1),
  (120, 30, '$1.000.000 COP', 0, 1);

-- 8. Diagnostico inicial global: 15 preguntas (4 Matematicas, 4 Ciencias Sociales, 4 Biologia, 3 Lectura Critica)
INSERT INTO `pregunta_diagnostica` (`id_pregunta_diag`, `area`, `enunciado`, `creado_por`, `activo`) VALUES
  (1, 'Matematicas', 'Cual es el resultado de simplificar (3/4) + (5/8) - (1/2)?', 1, 1),
  (2, 'Matematicas', 'Un triangulo rectangulo tiene catetos de 6 cm y 8 cm. Cuanto mide su hipotenusa?', 1, 1),
  (3, 'Matematicas', 'Si f(x) = 2x^2 - 3x + 1, cual es el valor de f(3)?', 1, 1),
  (4, 'Matematicas', 'Al lanzar un dado justo de 6 caras, cual es la probabilidad de obtener un numero primo?', 1, 1),
  (5, 'Ciencias Sociales', 'Cual fue la constitucion politica que introdujo la accion de tutela como mecanismo de proteccion de derechos fundamentales en Colombia?', 1, 1),
  (6, 'Ciencias Sociales', 'En la organizacion del Estado colombiano, que rama tiene como funcion principal hacer las leyes y ejercer control politico sobre el Gobierno?', 1, 1),
  (7, 'Ciencias Sociales', 'Que fenomeno economico describe el aumento generalizado y sostenido de los precios de bienes y servicios en un pais durante un periodo?', 1, 1),
  (8, 'Ciencias Sociales', 'Cual es un rasgo central de la Revolucion Industrial iniciada en Gran Bretana en el siglo XVIII?', 1, 1),
  (9, 'Biologia', 'Que organelo celular es el principal responsable de producir ATP mediante la respiracion celular aerobia en celulas eucariotas?', 1, 1),
  (10, 'Biologia', 'Durante la fotosintesis oxigenica, que gas absorben principalmente las plantas para fijar carbono en el ciclo de Calvin?', 1, 1),
  (11, 'Biologia', 'Que tipo de division celular produce gametos haploides con variabilidad genetica en organismos de reproduccion sexual?', 1, 1),
  (12, 'Biologia', 'En una cadena trofica terrestre, que nivel ocupan los organismos autotrofos como las plantas verdes?', 1, 1),
  (13, 'Lectura Critica', 'En un texto argumentativo, cual es la funcion principal de la tesis?', 1, 1),
  (14, 'Lectura Critica', 'Cuando un autor emplea una cita de autoridad dentro de un ensayo, su proposito mas habitual es:', 1, 1),
  (15, 'Lectura Critica', 'Que indica el conector logico "sin embargo" al inicio de una oracion?', 1, 1);

-- 60 opciones diagnosticas (1 correcta por pregunta)
INSERT INTO `opcion_diagnostica` (`id_opcion_diag`, `id_pregunta_diag`, `texto_opcion`, `es_correcta`, `activo`) VALUES
  (1, 1, '5/8', 0, 1),
  (2, 1, '7/8', 1, 1),
  (3, 1, '9/8', 0, 1),
  (4, 1, '11/8', 0, 1),
  (5, 2, '9 cm', 0, 1),
  (6, 2, '10 cm', 1, 1),
  (7, 2, '12 cm', 0, 1),
  (8, 2, '14 cm', 0, 1),
  (9, 3, '8', 0, 1),
  (10, 3, '10', 1, 1),
  (11, 3, '12', 0, 1),
  (12, 3, '16', 0, 1),
  (13, 4, '1/6', 0, 1),
  (14, 4, '1/3', 0, 1),
  (15, 4, '1/2', 1, 1),
  (16, 4, '2/3', 0, 1),
  (17, 5, 'Constitucion de 1886', 0, 1),
  (18, 5, 'Constitucion de 1991', 1, 1),
  (19, 5, 'Constitucion de Rionegro de 1863', 0, 1),
  (20, 5, 'Acto Legislativo de 1910', 0, 1),
  (21, 6, 'Rama Ejecutiva', 0, 1),
  (22, 6, 'Rama Legislativa', 1, 1),
  (23, 6, 'Rama Judicial', 0, 1),
  (24, 6, 'Ministerio Publico', 0, 1),
  (25, 7, 'Deflacion', 0, 1),
  (26, 7, 'Inflacion', 1, 1),
  (27, 7, 'Superavit fiscal', 0, 1),
  (28, 7, 'Revaluacion', 0, 1),
  (29, 8, 'Retorno exclusivo al trabajo artesanal rural', 0, 1),
  (30, 8, 'Mecanizacion de la produccion y uso de energia a vapor', 1, 1),
  (31, 8, 'Abolicion total del comercio internacional', 0, 1),
  (32, 8, 'Desaparicion de las ciudades industriales', 0, 1),
  (33, 9, 'Ribosoma', 0, 1),
  (34, 9, 'Mitocondria', 1, 1),
  (35, 9, 'Aparato de Golgi', 0, 1),
  (36, 9, 'Lisosoma', 0, 1),
  (37, 10, 'Oxigeno (O2)', 0, 1),
  (38, 10, 'Nitrogeno (N2)', 0, 1),
  (39, 10, 'Dioxido de carbono (CO2)', 1, 1),
  (40, 10, 'Metano (CH4)', 0, 1),
  (41, 11, 'Mitosis', 0, 1),
  (42, 11, 'Fision binaria', 0, 1),
  (43, 11, 'Meiosis', 1, 1),
  (44, 11, 'Gemacion', 0, 1),
  (45, 12, 'Productores primarios', 1, 1),
  (46, 12, 'Consumidores secundarios', 0, 1),
  (47, 12, 'Descomponedores terciarios', 0, 1),
  (48, 12, 'Superdepredadores', 0, 1),
  (49, 13, 'Enumerar fechas sin postura', 0, 1),
  (50, 13, 'Expresar la postura o idea central que el autor defiende', 1, 1),
  (51, 13, 'Incluir un glosario tecnico final', 0, 1),
  (52, 13, 'Reemplazar cualquier evidencia empirica', 0, 1),
  (53, 14, 'Respaldar su argumento con el criterio de un especialista reconocido', 1, 1),
  (54, 14, 'Evadir la conclusion del texto', 0, 1),
  (55, 14, 'Cambiar el tema principal del parrafo', 0, 1),
  (56, 14, 'Demostrar que no existen opiniones contrarias', 0, 1),
  (57, 15, 'Adicion de causas identicas', 0, 1),
  (58, 15, 'Contraste u oposicion parcial respecto a la idea previa', 1, 1),
  (59, 15, 'Secuencia cronologica estricta', 0, 1),
  (60, 15, 'Equivalencia o sinonimia literal', 0, 1);

-- 9. Gamificacion y economia inicial
INSERT INTO `movimiento_credito` (`id_movimiento_credito`, `id_estudiante`, `id_intento`, `tipo`, `cantidad`, `saldo_resultante`) VALUES
  (1, 1, NULL, 'abono_verificacion', 20, 20);

INSERT INTO `logro` (`id_logro`, `nombre`, `descripcion`, `criterio`, `recompensa_creditos`, `recompensa_perlas`, `activo`) VALUES
  (1, 'Primer Paso', 'Completa y aprueba tu primer nivel en cualquier materia.', 'niveles_aprobados >= 1', 5, 10, 1),
  (2, 'Racha de 7 Dias', 'Manten actividad academica evaluada durante 7 dias consecutivos.', 'racha_actual >= 7', 10, 15, 1),
  (3, 'Maestro de Nivel', 'Aprueba un nivel en el primer intento con puntaje perfecto.', 'primer_intento_aciertos == 10', 5, 20, 1),
  (4, 'Explorador Diagnostico', 'Finaliza el diagnostico inicial global de las 4 areas.', 'diagnostico_completado == 1', 5, 5, 1);

INSERT INTO `cosmetico` (`id_cosmetico`, `nombre`, `tipo`, `precio_perlas`, `url_asset`, `activo`) VALUES
  (1, 'Avatar Buho Sabio', 'avatar', 25, '/assets/cosmeticos/avatar-buho.png', 1),
  (2, 'Marco Dorado Clasico', 'marco', 30, '/assets/cosmeticos/marco-dorado.png', 1),
  (3, 'Tema Nocturno Estelar', 'tema_perfil', 45, '/assets/cosmeticos/tema-estelar.json', 1),
  (4, 'Insignia Laurel Academico', 'insignia_visual', 20, '/assets/cosmeticos/insignia-laurel.png', 1);

-- 10. Planes, Licencia Institucional, Pago y Notificacion
INSERT INTO `plan` (`id_plan`, `nombre`, `tipo`, `precio`, `duracion_dias`, `activo`) VALUES
  (1, 'Gratuito', 'gratuito', 0.00, NULL, 1),
  (2, 'Premium Mensual', 'premium_mensual', 19900.00, 30, 1),
  (3, 'Premium Trimestral', 'premium_trimestral', 49900.00, 90, 1),
  (4, 'Premium Anual', 'premium_anual', 159900.00, 365, 1),
  (5, 'Institucional', 'institucional', 450000.00, 365, 1);

INSERT INTO `licencia_academia` (`id_licencia`, `id_academia`, `id_plan`, `cupo_estudiantes`, `cupo_profesores`, `fecha_inicio`, `fecha_fin`, `estado`, `activo`) VALUES
  (1, 1, 5, 100, 15, '2026-01-01', '2026-12-31', 'activa', 1);

INSERT INTO `pago` (`id_pago`, `id_suscripcion`, `id_licencia`, `metodo`, `referencia_externa`, `monto`, `url_comprobante`, `estado`, `validado_por`, `fecha_validacion`) VALUES
  (1, NULL, 1, 'transferencia', 'TRX-DEMO-2026-0001', 450000.00, '/comprobantes/2026/trx-demo-0001.pdf', 'aprobado', 1, '2026-01-01 10:00:00');

INSERT INTO `notificacion` (`id_notificacion`, `id_usuario`, `titulo`, `mensaje`, `tipo`, `leida`) VALUES
  (1, 4, 'Bienvenido a CEREBRUM', 'Tu cuenta fue verificada exitosamente. Tienes 20 creditos iniciales disponibles para iniciar tu ruta de aprendizaje.', 'bienvenida', 0);

COMMIT;

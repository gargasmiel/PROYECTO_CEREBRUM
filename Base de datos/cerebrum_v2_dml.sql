USE `cerebrum`;
SET NAMES utf8mb4;


START TRANSACTION;

-- Usuarios (fecha de nacimiento, documento y telefono son datos ficticios)
INSERT INTO `usuario` (`id_usua`, `pri_nom`, `seg_nom`, `pri_ape`, `seg_ape`, `fecha_naci`, `tipo_doc`, `num_doc`, `correo`, `contra`, `tele`, `perl_dis`, `racha`, `rol`, `estado`) VALUES
  (1, 'Laura', 'Camila', 'Mendoza', 'Ruiz', '1988-03-14', 'CC', '1010000001', 'admin@cerebrum.edu.co', '$2b$10$CfKvowdeYWOU33BdBTlp3.RQv1FIyy0Dao12/w/3DI9eQPYi3GjlS', '3001000001', '0', 0, 'Administrador', b'1'),
  (2, 'Carlos', 'Eduardo', 'Pardo', 'Gomez', '1985-07-22', 'CC', '1010000002', 'profesor@academiademo.edu.co', '$2b$10$Pw86WTZyvQ8gqrs2oXzAWePb1/QZCygPGSqPy0DPYsFRi8qJCHIIS', '3001000002', '0', 0, 'Profesor', b'1'),
  (3, 'Sofia', 'Valentina', 'Rojas', 'Diaz', '2008-11-05', 'TI', '1020000003', 'estudiante.indep@cerebrum.edu.co', '$2b$10$u9B/3HgwYcrsZHULIhd6qOir/2vbjVyA58bEO5pYbpgGiCEWsp9v6', '3001000003', '0', 3, 'Estudiante', b'1'),
  (4, 'Mateo', 'Alejandro', 'Silva', 'Castro', '2008-02-18', 'TI', '1020000004', 'estudiante.acad@academiademo.edu.co', '$2b$10$wQnQ.6Cuat7UkSpYkuHKleT/qVqNYtJ2OXNFTmX4c09fgx3b9BANu', '3001000004', '0', 5, 'Estudiante', b'1');

-- Grados y cursos
INSERT INTO `grado` (`id_grado`, `grado`) VALUES
  (1, 'Decimo'),
  (2, 'Undecimo');

INSERT INTO `curso` (`id_curso`, `id_grado`, `curso`, `notas_global`, `horario`) VALUES
  (1, 1, '10A', 'Promedio global: 3.8', '2026-02-02'),
  (2, 2, '11A', 'Promedio global: 4.1', '2026-02-02');

-- Matriculas (Sofia: independiente, sin academia; Mateo: academia demo)
INSERT INTO `matricula` (`id_matricula`, `id_usua`, `id_curso`, `nombre_aca`, `anio_matricula`, `fecha_matricula`, `estado_matri`) VALUES
  (1, 3, 2, NULL, 2026, '2026-02-02', b'1'),
  (2, 4, 2, 'Academia Demo', 2026, '2026-02-03', b'1');

-- Materias
INSERT INTO `materia` (`id_mat`, `nombre`, `descrip`, `tipo_mat`) VALUES
  (1, 'Matematicas', 'Razonamiento cuantitativo, algebra, geometria, funciones y probabilidad.', 'Area fundamental'),
  (2, 'Ciencias Sociales', 'Historia, geografia, constitucion politica, economia y competencias ciudadanas.', 'Area fundamental'),
  (3, 'Biologia', 'Biologia celular, genetica, evolucion, fisiologia y ecologia de ecosistemas.', 'Area fundamental'),
  (4, 'Lectura Critica', 'Comprension literal, inferencial y critica de textos continuos y discontinuos.', 'Area fundamental');

-- Profesor <-> materias y curso <-> materias
INSERT INTO `usuario_materia` (`id_usua_profesor`, `id_mat`) VALUES
  (2, 1),
  (2, 4);

INSERT INTO `curso_materia` (`id_curso`, `id_mat`) VALUES
  (1, 1), (1, 2), (1, 3), (1, 4),
  (2, 1), (2, 2), (2, 3), (2, 4);

-- Temas y subtemas de Matematicas
INSERT INTO `tema` (`id_tema`, `id_mat`, `nombre`, `descr`) VALUES
  (1, 1, 'Fundamentos de Algebra y Ecuaciones', 'Ecuaciones lineales y proporciones: principio de equivalencia entre los dos miembros de una igualdad.'),
  (2, 1, 'Funciones y Relaciones', 'Funcion como regla de correspondencia entre dominio y codominio, en forma tabular, grafica y algebraica.');

INSERT INTO `subtema` (`id_sub`, `id_tema`, `nombre`, `descri`) VALUES
  (1, 1, 'Ecuaciones Lineales y Proporcionalidad', 'Despeje de incognitas de primer grado, razones, proporciones directas e inversas y modelado de problemas cotidianos.');

-- Biblioteca digital
INSERT INTO `biblioteca_digital` (`id_recurso`, `id_sub`, `titulo`, `descri`, `tipo_recur`, `url_recur`) VALUES
  (1, 1, 'Formulario Maestro de Algebra Basica', 'Compendio de propiedades algebraicas, productos notables y proporciones.', 'pdf', '/biblioteca/global/formulario-algebra.pdf'),
  (2, NULL, 'Manual de Estrategias de Lectura Critica', 'Tecnicas para identificar tesis, argumentos y conectores logicos.', 'lectura', '/biblioteca/global/manual-lectura-critica.pdf');

-- Evaluaciones: 30 preguntas del subtema 1 (3 bloques de 10). texto_opc = opcion correcta.
INSERT INTO `evaluacion` (`nombre`, `decrip`, `tipo_eva`, `enun`, `difi`, `texto_opc`, `respuesta_estudiante`, `correcto`, `nota`, `explicacion`, `num_intentos`, `estado`) VALUES
  ('Algebra B1 P1', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Resuelve la ecuacion lineal 3x + 6 = 21. Cual es el valor de x?', 'facil', '5', '', b'0', 0, 'Resta 6 en ambos lados para obtener 3x = 15 y divide entre 3 para hallar x = 5.', '0', 'Pendiente'),
  ('Algebra B1 P2', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Si 4 cuadernos cuestan $24.000 COP, cuanto cuestan 7 cuadernos al mismo precio unitario?', 'facil', '$42.000 COP', '', b'0', 0, 'Cada cuaderno cuesta 24.000 / 4 = 6.000 COP; por 7 cuadernos se pagan 42.000 COP.', '0', 'Pendiente'),
  ('Algebra B1 P3', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Verdadero o falso', 'Determina si la siguiente afirmacion es verdadera o falsa: la solucion de 5x - 10 = 0 es x = 2.', 'facil', 'Verdadero', '', b'0', 0, 'Al despejar 5x = 10 resulta x = 2, por lo tanto la afirmacion es verdadera.', '0', 'Pendiente'),
  ('Algebra B1 P4', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Encuentra el valor de x en la ecuacion 2(x - 3) + 4 = 3x - 5.', 'medio', '3', '', b'0', 0, 'Al expandir 2x - 6 + 4 = 3x - 5 se obtiene 2x - 2 = 3x - 5, de donde x = 3.', '0', 'Pendiente'),
  ('Algebra B1 P5', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'En un curso hay 36 estudiantes y la razon entre mujeres y hombres es 5 : 4. Cuantas mujeres hay?', 'medio', '20', '', b'0', 0, 'La suma de partes es 5 + 4 = 9; cada parte equivale a 36 / 9 = 4, asi que hay 5 * 4 = 20 mujeres.', '0', 'Pendiente'),
  ('Algebra B1 P6', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Problema', 'Un tanque se llena a razon constante de 12 litros por minuto. Si ya contiene 45 litros, cuantos minutos adicionales tarda en llegar a 141 litros?', 'medio', '8 minutos', '', b'0', 0, 'Faltan 141 - 45 = 96 litros; a 12 litros/minuto toma 96 / 12 = 8 minutos.', '0', 'Pendiente'),
  ('Algebra B1 P7', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Resuelve la ecuacion con fracciones (x + 2)/3 - (x - 1)/4 = 2.', 'dificil', '13', '', b'0', 0, 'Multiplica toda la ecuacion por 12 para eliminar denominadores: 4(x + 2) - 3(x - 1) = 24, obteniendo x = 13.', '0', 'Pendiente'),
  ('Algebra B1 P8', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Problema', 'Dos ciclistas parten de ciudades separadas 210 km avanzando uno hacia el otro a 18 km/h y 24 km/h. En cuantas horas se encuentran?', 'dificil', '5 horas', '', b'0', 0, 'Sus velocidades se suman: 18 + 24 = 42 km/h; el encuentro ocurre en 210 / 42 = 5 horas.', '0', 'Pendiente'),
  ('Algebra B1 P9', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Si 3 maquinas imprimen 1.200 folletos en 4 horas, cuantas horas tardaran 5 maquinas iguales en imprimir 3.000 folletos?', 'dificil', '6 horas', '', b'0', 0, 'Cada maquina produce 100 folletos/hora; 5 maquinas producen 500 folletos/hora y requieren 3.000 / 500 = 6 horas.', '0', 'Pendiente'),
  ('Algebra B1 P10', 'Bloque 1 de ecuaciones lineales y proporcionalidad', 'Problema', 'La edad actual de Ana es el triple de la de Luis. Dentro de 10 anos, la edad de Ana sera el doble de la de Luis. Cuantos anos tiene Luis hoy?', 'dificil', '10 anos', '', b'0', 0, 'Plantea 3L + 10 = 2(L + 10), de donde 3L + 10 = 2L + 20 y resulta L = 10 anos.', '0', 'Pendiente'),
  ('Algebra B2 P1', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Que valor de y satisface la ecuacion 7y - 4 = 3y + 12?', 'facil', '4', '', b'0', 0, 'Agrupa terminos: 7y - 3y = 12 + 4 => 4y = 16 => y = 4.', '0', 'Pendiente'),
  ('Algebra B2 P2', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'En un mapa a escala 1 : 50.000, una distancia de 4 cm equivale en la realidad a:', 'facil', '2 km', '', b'0', 0, '4 * 50.000 cm = 200.000 cm; dividiendo entre 100.000 cm/km se obtiene 2 km.', '0', 'Pendiente'),
  ('Algebra B2 P3', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Verdadero o falso', 'Verdadero o falso: si a/b = c/d con b y d distintos de cero, entonces siempre se cumple a*d = b*c.', 'facil', 'Verdadero', '', b'0', 0, 'Es la propiedad fundamental de las proporciones (producto cruzado igual), por tanto es verdadero.', '0', 'Pendiente'),
  ('Algebra B2 P4', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Un producto cuesta $85.000 COP despues de aplicar un descuento del 15%. Cual era su precio original?', 'medio', '$100.000 COP', '', b'0', 0, 'El precio pagado corresponde al 85% del original: 85.000 / 0,85 = $100.000 COP.', '0', 'Pendiente'),
  ('Algebra B2 P5', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Despeja m de la ecuacion 4(2m - 1) - 3(m + 2) = 5.', 'medio', '3', '', b'0', 0, 'Desarrollando: 8m - 4 - 3m - 6 = 5 => 5m - 10 = 5 => 5m = 15 => m = 3.', '0', 'Pendiente'),
  ('Algebra B2 P6', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Problema', 'La suma de tres numeros enteros pares consecutivos es 78. Cual es el numero mayor?', 'medio', '28', '', b'0', 0, 'Planteando n + (n+2) + (n+4) = 78 resulta 3n + 6 = 78, n = 24, y el mayor es 28.', '0', 'Pendiente'),
  ('Algebra B2 P7', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Resuelve para x: (x + 3)/5 + (x + 2)/2 = 3.', 'dificil', '2', '', b'0', 0, 'Multiplica por 10: 2(x + 3) + 5(x + 2) = 30 => 7x + 16 = 30 => 7x = 14 => x = 2.', '0', 'Pendiente'),
  ('Algebra B2 P8', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Problema', 'Cuantos litros de solucion salina al 20% deben mezclarse con 10 litros al 50% para obtener una mezcla al 30%?', 'dificil', '20 litros', '', b'0', 0, '0,20x + 0,50(10) = 0,30(x + 10) => 0,20x + 5 = 0,30x + 3 => 2 = 0,10x => x = 20 litros.', '0', 'Pendiente'),
  ('Algebra B2 P9', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'En una proporcion inversa, 6 obreros construyen un muro en 15 dias. Si luego de 5 dias de trabajo se retiran 2 obreros, cuantos dias adicionales tardaran los restantes en terminar?', 'dificil', '15 dias', '', b'0', 0, 'Trabajo total = 6 * 15 = 90 jornales. En 5 dias completaron 30 jornales; quedan 60 jornales para 4 obreros = 15 dias.', '0', 'Pendiente'),
  ('Algebra B2 P10', 'Bloque 2 de ecuaciones lineales y proporcionalidad', 'Problema', 'Un padre reparte $520.000 COP entre sus tres hijos de forma directamente proporcional a sus edades: 4, 6 y 10 anos. Cuanto recibe el hijo mayor?', 'dificil', '$260.000 COP', '', b'0', 0, 'Suma de edades = 4 + 6 + 10 = 20. El mayor recibe (10/20) = 50% de $520.000 = $260.000 COP.', '0', 'Pendiente'),
  ('Algebra B3 P1', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Cual es la solucion de la ecuacion x/4 + 3 = 8?', 'facil', '20', '', b'0', 0, 'Resta 3 para tener x/4 = 5 y multiplica por 4 para obtener x = 20.', '0', 'Pendiente'),
  ('Algebra B3 P2', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Si 2 kg de manzanas valen $9.000 COP, cuanto valen 5 kg al mismo precio?', 'facil', '$22.500 COP', '', b'0', 0, 'El precio por kg es $4.500 COP; por 5 kg se pagan 5 * 4.500 = $22.500 COP.', '0', 'Pendiente'),
  ('Algebra B3 P3', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Verdadero o falso', 'Verdadero o falso: en una relacion inversamente proporcional entre dos magnitudes positivas, al duplicar una de ellas la otra se reduce a la mitad.', 'facil', 'Verdadero', '', b'0', 0, 'Como el producto x*y = k es constante, si x se multiplica por 2 entonces y debe dividirse por 2.', '0', 'Pendiente'),
  ('Algebra B3 P4', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Resuelve la proporcion (x + 1) / 6 = (2x - 3) / 9.', 'medio', '9', '', b'0', 0, 'Producto cruzado: 9(x + 1) = 6(2x - 3) => 9x + 9 = 12x - 18 => 27 = 3x => x = 9.', '0', 'Pendiente'),
  ('Algebra B3 P5', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'El perimetro de un rectangulo mide 54 cm y su largo mide 5 cm mas que su ancho. Cuanto mide el ancho?', 'medio', '11 cm', '', b'0', 0, '2a + 2(a + 5) = 54 => 4a + 10 = 54 => 4a = 44 => a = 11 cm.', '0', 'Pendiente'),
  ('Algebra B3 P6', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Problema', 'En un examen de 40 preguntas cada acierto suma 3 puntos y cada error resta 1 punto. Si un estudiante respondio todas y obtuvo 88 puntos, cuantas respondio bien?', 'medio', '32', '', b'0', 0, '3c - (40 - c) = 88 => 4c - 40 = 88 => 4c = 128 => c = 32 aciertos.', '0', 'Pendiente'),
  ('Algebra B3 P7', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Halla el valor de k para que la ecuacion 3(x - 2) + k = 2(x + 5) - 1 tenga solucion x = 4.', 'dificil', '11', '', b'0', 0, 'Sustituye x = 4: 3(2) + k = 2(9) - 1 => 6 + k = 17 => k = 11.', '0', 'Pendiente'),
  ('Algebra B3 P8', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Problema', 'Un grifo A llena una piscina en 6 horas y un grifo B la llena en 12 horas. Si ambos se abren juntos, en cuantas horas llenan la piscina?', 'dificil', '4 horas', '', b'0', 0, 'Sumando caudales: 1/6 + 1/12 = 3/12 = 1/4 de piscina por hora, asi que tardan 4 horas.', '0', 'Pendiente'),
  ('Algebra B3 P9', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Opcion multiple', 'Si (3x - 2)/4 - (2x + 1)/3 = 1/6, cual es el valor de x?', 'dificil', '12', '', b'0', 0, 'Multiplica por 12: 3(3x - 2) - 4(2x + 1) = 2 => 9x - 6 - 8x - 4 = 2 => x - 10 = 2 => x = 12.', '0', 'Pendiente'),
  ('Algebra B3 P10', 'Bloque 3 de ecuaciones lineales y proporcionalidad', 'Problema', 'Una empresa reparte una bonificacion inversamente proporcional a las faltas anuales de dos empleados (2 faltas y 3 faltas). Si el monto total es $1.500.000 COP, cuanto recibe quien tuvo 2 faltas?', 'dificil', '$900.000 COP', '', b'0', 0, 'Inversamente proporcional a 2 y 3 equivale a directamente proporcional a 1/2 y 1/3 (razon 3 : 2); recibe (3/5) de 1.500.000 = $900.000 COP.', '0', 'Pendiente');

-- Relacion subtema <-> evaluacion (las 30 evaluaciones pertenecen al subtema 1)
INSERT INTO `subtema_evaluacion` (`id_sub`, `id_eva`)
SELECT 1, `id_eva` FROM `evaluacion`;

COMMIT;



-- B1. Usuarios activos ordenados por rol
SELECT
  id_usua,
  CONCAT(pri_nom, ' ', pri_ape) AS nombre_completo,
  correo,
  rol,
  racha
FROM usuario
WHERE estado = 1
ORDER BY FIELD(rol, 'Administrador', 'Profesor', 'Estudiante'), pri_ape ASC;

-- B2. Estudiantes con su matricula, curso, grado y materias del curso
SELECT
  u.id_usua,
  CONCAT(u.pri_nom, ' ', u.pri_ape) AS estudiante,
  m.id_matricula,
  m.anio_matricula,
  g.grado,
  c.curso,
  mat.nombre AS materia
FROM usuario u
INNER JOIN matricula m ON m.id_usua = u.id_usua
INNER JOIN curso c ON c.id_curso = m.id_curso
INNER JOIN grado g ON g.id_grado = c.id_grado
INNER JOIN curso_materia cm ON cm.id_curso = c.id_curso
INNER JOIN materia mat ON mat.id_mat = cm.id_mat
WHERE u.estado = 1
  AND m.estado_matri = 1
ORDER BY estudiante ASC, mat.id_mat ASC;

-- B3. Comparar estudiantes independientes e institucionales
SELECT
  u.id_usua,
  CONCAT(u.pri_nom, ' ', u.pri_ape) AS estudiante,
  COALESCE(m.nombre_aca, 'Independiente (sin academia)') AS modalidad,
  u.racha,
  COUNT(m.id_matricula) AS total_matriculas
FROM usuario u
LEFT JOIN matricula m ON m.id_usua = u.id_usua
WHERE u.rol = 'Estudiante'
  AND u.estado = 1
GROUP BY u.id_usua, estudiante, modalidad, u.racha
ORDER BY u.id_usua ASC;

-- B4. Materias con total de temas, subtemas, recursos y evaluaciones
SELECT
  mat.id_mat,
  mat.nombre AS materia,
  COUNT(DISTINCT t.id_tema) AS total_temas,
  COUNT(DISTINCT s.id_sub) AS total_subtemas,
  COUNT(DISTINCT b.id_recurso) AS total_recursos,
  COUNT(DISTINCT se.id_eva) AS total_evaluaciones
FROM materia mat
LEFT JOIN tema t ON t.id_mat = mat.id_mat
LEFT JOIN subtema s ON s.id_tema = t.id_tema
LEFT JOIN biblioteca_digital b ON b.id_sub = s.id_sub
LEFT JOIN subtema_evaluacion se ON se.id_sub = s.id_sub
GROUP BY mat.id_mat, mat.nombre
ORDER BY mat.id_mat ASC;

-- B5. Evaluaciones por subtema y dificultad (HAVING: subtemas con 30 evaluaciones)
SELECT
  s.id_sub,
  s.nombre AS subtema,
  SUM(CASE WHEN e.difi = 'facil'   THEN 1 ELSE 0 END) AS faciles,
  SUM(CASE WHEN e.difi = 'medio'   THEN 1 ELSE 0 END) AS medias,
  SUM(CASE WHEN e.difi = 'dificil' THEN 1 ELSE 0 END) AS dificiles,
  COUNT(e.id_eva) AS total_evaluaciones
FROM subtema s
INNER JOIN subtema_evaluacion se ON se.id_sub = s.id_sub
INNER JOIN evaluacion e ON e.id_eva = se.id_eva
GROUP BY s.id_sub, s.nombre
HAVING COUNT(e.id_eva) = 30;

-- B6. Evaluaciones por tipo
SELECT
  tipo_eva,
  COUNT(*) AS total,
  ROUND(AVG(nota), 2) AS nota_promedio
FROM evaluacion
GROUP BY tipo_eva
ORDER BY total DESC;

-- B7. Materias con temas y recursos (subconsultas escalares)
SELECT
  m.id_mat,
  m.nombre AS materia,
  (SELECT COUNT(*) FROM tema t WHERE t.id_mat = m.id_mat) AS temas,
  (SELECT COUNT(*)
     FROM biblioteca_digital b
     INNER JOIN subtema s ON s.id_sub = b.id_sub
     INNER JOIN tema t ON t.id_tema = s.id_tema
    WHERE t.id_mat = m.id_mat) AS recursos_biblioteca
FROM materia m
ORDER BY m.id_mat ASC;

-- B8. Usuarios con matricula activa en 2026 (subconsulta IN)
SELECT
  u.id_usua,
  u.correo,
  u.racha
FROM usuario u
WHERE u.id_usua IN (
  SELECT m.id_usua
  FROM matricula m
  WHERE m.anio_matricula = 2026
    AND m.estado_matri = 1
);

-- B9. Profesores con materias asignadas (subconsulta EXISTS)
SELECT
  u.id_usua,
  CONCAT(u.pri_nom, ' ', u.pri_ape) AS profesor,
  u.correo
FROM usuario u
WHERE u.rol = 'Profesor'
  AND EXISTS (
    SELECT 1
    FROM usuario_materia um
    WHERE um.id_usua_profesor = u.id_usua
  );

-- B10. Cursos con matriculas por encima del promedio (tabla derivada)
SELECT
  c.id_curso,
  c.curso,
  conteo.total_matriculas,
  prom.promedio_matriculas
FROM curso c
INNER JOIN (
  SELECT id_curso, COUNT(*) AS total_matriculas
  FROM matricula
  GROUP BY id_curso
) AS conteo ON conteo.id_curso = c.id_curso
INNER JOIN (
  SELECT ROUND(AVG(t.total), 2) AS promedio_matriculas
  FROM (SELECT COUNT(*) AS total FROM matricula GROUP BY id_curso) AS t
) AS prom ON conteo.total_matriculas >= prom.promedio_matriculas
ORDER BY conteo.total_matriculas DESC;

-- B11. Profesor -> materia -> temas
SELECT
  CONCAT(u.pri_nom, ' ', u.pri_ape) AS profesor,
  mat.nombre AS materia,
  t.nombre AS tema,
  s.nombre AS subtema
FROM usuario u
INNER JOIN usuario_materia um ON um.id_usua_profesor = u.id_usua
INNER JOIN materia mat ON mat.id_mat = um.id_mat
LEFT JOIN tema t ON t.id_mat = mat.id_mat
LEFT JOIN subtema s ON s.id_tema = t.id_tema
WHERE u.rol = 'Profesor'
ORDER BY mat.id_mat ASC, t.id_tema ASC, s.id_sub ASC;

-- B12. Probar un cambio de racha sin guardar el resultado
START TRANSACTION;
UPDATE usuario
SET racha = racha + 1
WHERE id_usua = 3;

SELECT id_usua, racha AS racha_simulada
FROM usuario
WHERE id_usua = 3;
ROLLBACK;



-- C1.1 Una columna
UPDATE usuario
SET tele = '3109998877'
WHERE id_usua = 3;

-- C1.2 Varias columnas
UPDATE curso
SET notas_global = 'Promedio global: 4.0',
    horario = '2026-02-09'
WHERE id_curso = 1;

-- C1.3 Cambiar la academia de una matricula
UPDATE matricula
SET nombre_aca = 'Academia Demo Bogota'
WHERE id_matricula = 2;

-- C1.4 Registrar la respuesta de un estudiante en una evaluacion
UPDATE evaluacion
SET respuesta_estudiante = '5',
    correcto = b'1',
    nota = 5.00,
    num_intentos = '1',
    estado = 'Resuelta'
WHERE nombre = 'Algebra B1 P1';

-- C1.5 UPDATE con JOIN: activar las evaluaciones faciles del subtema 1
UPDATE evaluacion e
INNER JOIN subtema_evaluacion se ON se.id_eva = e.id_eva
SET e.estado = 'Activa'
WHERE se.id_sub = 1
  AND e.difi = 'facil'
  AND e.estado = 'Pendiente';

-- C1.6 UPDATE con subconsulta: sumar 1 a la racha de estudiantes con matricula activa en 2026
UPDATE usuario
SET racha = racha + 1
WHERE rol = 'Estudiante'
  AND id_usua IN (
    SELECT id_usua
    FROM matricula
    WHERE anio_matricula = 2026
      AND estado_matri = 1
  );

-- Verificar los cambios
SELECT id_usua, tele, racha FROM usuario WHERE rol = 'Estudiante';
SELECT id_matricula, nombre_aca FROM matricula;
SELECT estado, COUNT(*) AS total FROM evaluacion GROUP BY estado;


START TRANSACTION;

INSERT INTO `usuario` (`id_usua`, `pri_nom`, `pri_ape`, `fecha_naci`, `tipo_doc`, `num_doc`, `correo`, `contra`, `tele`, `perl_dis`, `racha`, `rol`, `estado`) VALUES
  (5, 'Temporal', 'Borrar', '2008-01-01', 'TI', '1020000005', 'temporal@cerebrum.edu.co', '$2b$10$TGB9Kt0RO5GoSQR5G3Er6us/p.YQnXGkaFzrE2aAZoYm7g11.Nk2u', '3000000000', '0', 0, 'Estudiante', b'1');

INSERT INTO `matricula` (`id_matricula`, `id_usua`, `id_curso`, `nombre_aca`, `anio_matricula`, `fecha_matricula`, `estado_matri`) VALUES
  (3, 5, 1, NULL, 2026, '2026-02-10', b'1');

INSERT INTO `subtema` (`id_sub`, `id_tema`, `nombre`, `descri`) VALUES
  (2, 1, 'Subtema temporal', NULL);

INSERT INTO `biblioteca_digital` (`id_recurso`, `id_sub`, `titulo`, `descri`, `tipo_recur`, `url_recur`) VALUES
  (3, 2, 'Recurso temporal', NULL, 'enlace', '/biblioteca/temporal.html');

INSERT INTO `evaluacion` (`nombre`, `decrip`, `tipo_eva`, `enun`, `difi`, `texto_opc`, `respuesta_estudiante`, `correcto`, `nota`, `explicacion`, `num_intentos`, `estado`) VALUES
  ('TEMP evaluacion', NULL, 'Opcion multiple', 'Pregunta temporal', 'facil', 'A', '', b'0', 0, 'Temporal', '0', 'Pendiente');

INSERT INTO `subtema_evaluacion` (`id_sub`, `id_eva`)
SELECT 2, `id_eva` FROM `evaluacion` WHERE `nombre` = 'TEMP evaluacion';

COMMIT;

-- C2.1 DELETE simple: la matricula debe borrarse antes que el usuario (FK RESTRICT)
DELETE FROM matricula
WHERE id_matricula = 3;

-- C2.2 DELETE del usuario temporal (ya sin matricula)
DELETE FROM usuario
WHERE id_usua = 5
  AND rol = 'Estudiante';

-- C2.3 ON DELETE CASCADE: al borrar la evaluacion se borra su fila en subtema_evaluacion
SELECT COUNT(*) AS vinculos_antes FROM subtema_evaluacion WHERE id_sub = 2;

DELETE FROM evaluacion
WHERE nombre = 'TEMP evaluacion';

SELECT COUNT(*) AS vinculos_despues FROM subtema_evaluacion WHERE id_sub = 2;

-- C2.4 ON DELETE SET NULL: al borrar el subtema, el recurso queda con id_sub = NULL
DELETE FROM subtema
WHERE id_sub = 2;

SELECT id_recurso, titulo, id_sub FROM biblioteca_digital WHERE id_recurso = 3;

-- C2.5 DELETE con subconsulta: borrar recursos que ya no tienen subtema
DELETE FROM biblioteca_digital
WHERE id_sub IS NULL
  AND id_recurso IN (
    SELECT id_recurso FROM (
      SELECT id_recurso FROM biblioteca_digital WHERE titulo LIKE 'Recurso temporal%'
    ) AS temporales
  );

-- C2.6 DELETE probado con ROLLBACK (no se pierde la asignacion del profesor)
START TRANSACTION;

DELETE FROM usuario_materia
WHERE id_mat IN (SELECT id_mat FROM materia WHERE nombre = 'Lectura Critica');

SELECT id_usua_profesor, id_mat FROM usuario_materia;
ROLLBACK;

SELECT id_usua_profesor, id_mat FROM usuario_materia;


-- D1. Auditoria: usuarios cuya contrasena NO tiene formato bcrypt (debe devolver 0 filas)
SELECT id_usua, correo
FROM usuario
WHERE contra NOT REGEXP '^[$]2[aby][$][0-9]{2}[$][./A-Za-z0-9]{53}$';

-- D2. Auditoria: hashes repetidos (con bcrypt nunca deberia haber; indica contrasenas sin salt o en texto plano)
SELECT contra, COUNT(*) AS veces
FROM usuario
GROUP BY contra
HAVING COUNT(*) > 1;

-- D3. Inicio de sesion: se trae el hash por correo y la APLICACION lo compara con bcrypt.compare().
--     Nunca se compara la contrasena en SQL (no usar WHERE contra = 'texto').
SELECT id_usua, rol, contra
FROM usuario
WHERE correo = 'estudiante.indep@cerebrum.edu.co'
  AND estado = 1;

-- D4. Cambio de contrasena: se guarda el NUEVO hash generado por la aplicacion.
--     (Hash de ejemplo para la contrasena de prueba: Cerebrum#2026)
UPDATE usuario
SET contra = '$2b$10$TGB9Kt0RO5GoSQR5G3Er6us/p.YQnXGkaFzrE2aAZoYm7g11.Nk2u'
WHERE id_usua = 3
  AND estado = 1;

-- D5. Vista sin la contrasena: es la que deben consultar los reportes y las pantallas de la aplicacion
CREATE OR REPLACE VIEW v_usuario_publico AS
SELECT
  id_usua,
  CONCAT(pri_nom, ' ', pri_ape) AS nombre_completo,
  correo,
  rol,
  racha,
  estado
FROM usuario;

SELECT * FROM v_usuario_publico;

-- D6. Triggers: la base rechaza cualquier contrasena que no sea un hash bcrypt (INSERT y UPDATE)
DROP TRIGGER IF EXISTS trg_usuario_contra_ins;
DROP TRIGGER IF EXISTS trg_usuario_contra_upd;

DELIMITER $$

CREATE TRIGGER trg_usuario_contra_ins
BEFORE INSERT ON usuario
FOR EACH ROW
BEGIN
  IF NEW.contra NOT REGEXP '^[$]2[aby][$][0-9]{2}[$][./A-Za-z0-9]{53}$' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La contrasena debe almacenarse como hash bcrypt, no en texto plano';
  END IF;
END$$

CREATE TRIGGER trg_usuario_contra_upd
BEFORE UPDATE ON usuario
FOR EACH ROW
BEGIN
  IF NEW.contra <> OLD.contra
     AND NEW.contra NOT REGEXP '^[$]2[aby][$][0-9]{2}[$][./A-Za-z0-9]{53}$' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La contrasena debe almacenarse como hash bcrypt, no en texto plano';
  END IF;
END$$

DELIMITER ;

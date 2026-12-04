const COSMETICOS_CATALOGO = [
  { codigo: 'avatar_buho', nombre: 'Avatar Búho Sabio', descripcion: 'Ícono exclusivo del búho académico para tu perfil.', tipo: 'avatar', precio_perlas: 15, icono_o_asset: 'bi-emoji-sunglasses-fill', campo_db: 'avatar_equipado' },
  { codigo: 'avatar_cohete', nombre: 'Avatar Cohete Estelar', descripcion: 'Ícono espacial para estudiantes exploradores.', tipo: 'avatar', precio_perlas: 20, icono_o_asset: 'bi-rocket-takeoff-fill', campo_db: 'avatar_equipado' },
  { codigo: 'marco_dorado', nombre: 'Marco Dorado Clásico', descripcion: 'Borde dorado brillante alrededor de tu avatar.', tipo: 'marco', precio_perlas: 25, icono_o_asset: 'marco-dorado', campo_db: 'marco_equipado' },
  { codigo: 'marco_neon', nombre: 'Marco Neón Cian', descripcion: 'Borde luminoso futurista en tonos cian.', tipo: 'marco', precio_perlas: 30, icono_o_asset: 'marco-neon', campo_db: 'marco_equipado' },
  { codigo: 'tema_estelar', nombre: 'Tema Nocturno Estelar', descripcion: 'Estilo visual oscuro elegante para tu panel.', tipo: 'tema_perfil', precio_perlas: 35, icono_o_asset: 'tema-estelar', campo_db: 'tema_perfil_equipado' },
  { codigo: 'tema_esmeralda', nombre: 'Tema Bosque Esmeralda', descripcion: 'Paleta verde natural inspirada en ciencias.', tipo: 'tema_perfil', precio_perlas: 30, icono_o_asset: 'tema-esmeralda', campo_db: 'tema_perfil_equipado' },
  { codigo: 'insignia_laurel', nombre: 'Insignia Laurel Académico', descripcion: 'Distintivo honorífico junto a tu nombre.', tipo: 'insignia_visual', precio_perlas: 15, icono_o_asset: 'bi-award-fill', campo_db: 'insignia_equipada' },
  { codigo: 'insignia_corona', nombre: 'Insignia Corona Sabia', descripcion: 'Corona dorada de alto rendimiento escolar.', tipo: 'insignia_visual', precio_perlas: 40, icono_o_asset: 'bi-trophy-fill', campo_db: 'insignia_equipada' },
];

const LOGROS_SISTEMA = [
  { codigo: 'diagnostico', nombre: 'Explorador Diagnóstico', descripcion: 'Completa tu encuesta diagnóstica inicial de 15 preguntas ABCD.', recompensa_perlas: 15, icono: 'bi-compass-fill' },
  { codigo: 'biblioteca', nombre: 'Lector de Biblioteca', descripcion: 'Marca como visto tu primer tema en la Biblioteca.', recompensa_perlas: 10, icono: 'bi-journal-check' },
  { codigo: 'primer_subtema', nombre: 'Primer Subtema Superado', descripcion: 'Aprueba tu primer subtema con 80% o más.', recompensa_perlas: 15, icono: 'bi-star-fill' },
  { codigo: 'maestro_tema', nombre: 'Maestro del Tema', descripcion: 'Aprueba una evaluación final de tema con 80% o más.', recompensa_perlas: 25, icono: 'bi-mortarboard-fill' },
  { codigo: 'racha_3', nombre: 'Racha Constante', descripcion: 'Mantén una racha de 3 días consecutivos de estudio.', recompensa_perlas: 20, icono: 'bi-fire' },
];

const COSMETICO_POR_CODIGO = new Map(COSMETICOS_CATALOGO.map((c) => [c.codigo, c]));

module.exports = { COSMETICOS_CATALOGO, COSMETICO_POR_CODIGO, LOGROS_SISTEMA };

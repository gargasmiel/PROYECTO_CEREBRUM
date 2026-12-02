# CEREBRUM v4.2 — Plataforma Web Escolar Optimizada (11 Tablas en 3FN)

Plataforma educativa completa para grados **1° a 11°**, vendida como **software completo institucional** (sin *Free*, sin *créditos*, sin anuncios ni licencias por cupos).

## Novedades Clave v4.2
1. **Base de datos 100% optimizada en almacenamiento y velocidad (11 Tablas 3FN):**
   - Tipos enteros exactos (`TINYINT`, `SMALLINT`, `MEDIUMINT`, `INT UNSIGNED`), `CHAR(60)` ASCII para hashes bcrypt, `ENUM(1B)` en `tipo_documento`, `VARCHAR` acotados en lugar de `TEXT` en preguntas/descripciones (tablas temporales en RAM), validación nativa `CHECK (JSON_VALID(...))` e índices compuestos de cobertura.
   - Cobertura curricular y **Encuesta Diagnóstica de 15 preguntas ABCD en todos los grados (`1°` a `11°`)** (1.995 preguntas semilla en total).
2. **Autorregistro Público Exclusivo de Estudiante (`/registro` → `/estudiante/diagnostico`):**
   - Cualquier estudiante nuevo puede crear su cuenta (`rol = 'estudiante'` fijo en backend; rechaza con `403` cualquier intento de elevar rol), elegir su curso `1°–11°`, quedar matriculado automáticamente e iniciar de inmediato su encuesta diagnóstica de 15 preguntas ABCD.
3. **Gestión Completa de Profesores desde Administración (`/admin/usuarios`):**
   - El Administrador crea cuentas de `profesor` con documento, teléfono, especialidad y asignaciones relacionales `profesor_materia` (materia + curso) en una sola operación, además de gestionar asignaciones en línea.
4. **UI/UX Moderna y Responsiva:**
   - Diseño unificado con tarjetas KPI, banners contextuales, menú lateral adaptable a móviles, barra de progreso en diagnósticos/evaluaciones y opciones ABCD interactivas.

## Arquitectura Relacional Directa por Rol (11 Tablas)
- **`usuario`** · **`curso`** · **`materia`** · **`profesor_materia`** · **`matricula`** (con diagnóstico 1:1) · **`tema`** · **`subtema`** (nivel evaluable directo) · **`biblioteca`** · **`pregunta`** · **`progreso_tema`** · **`evaluacion`**.

## Estructura del Repositorio
- `Base de datos/`: `cerebrum_v2.sql`, `cerebrum_v2_seed.sql` (1.995 preguntas ABCD en grados `1°–11°`), `cerebrum_v2_consultas_dml.sql`, `DICCIONARIO_DE_DATOS.md`.
- `ComponentesMetodologicos/`: `Base/Normalizacion.xlsx` (0FN–3FN), documentos metodológicos, requerimientos (RF/RNF/IEEE830) y costos actualizados.
- `Diagramas/S.GENERAL/`: fuentes Mermaid/PlantUML (`Fuentes_v3/`) y `GUIA_ACTUALIZACION_VPP.md/.docx`.
- `React cerebrum/`: Backend Express 5 + MariaDB (`backend/`) y Frontend React 19 + Vite (`frontend/`).

## Arranque Rápido
```bash
cd "React cerebrum"
npm run seed:backend
npm run dev
```

### Credenciales de Prueba (Todas en tabla `usuario`)
- **Administrador (`admin`):** `admin@cerebrum.edu.co` / `Admin123*`
- **Coordinación (`academia`):** `colegio@sanjose.edu.co` / `Academia123*`
- **Profesor (`profesor`):** `prof.matematicas@sanjose.edu.co` / `Profesor123*`
- **Estudiantes (`estudiante`):** `mateo.silva@sanjose.edu.co` / `Estudiante123*` y `sofia.rojas@sanjose.edu.co` / `Estudiante123*`

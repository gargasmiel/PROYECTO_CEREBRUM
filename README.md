# CEREBRUM **Plataforma Web Escolar Optimizada**
Plataforma educativa completa para grados **1° a 11°**, vendida como **software completo institucional**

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

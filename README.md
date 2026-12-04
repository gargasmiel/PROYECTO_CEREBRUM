<<<<<<< HEAD
# CEREBRUM — Plataforma de Refuerzo Académico Ramificado y Gamificado

Plataforma web responsiva de micro-aprendizaje y refuerzo académico estructurado por jerarquía curricular (**Materia → Tema → Subtema → Nivel**), con banco adaptativo por bloques de 30 preguntas, sistema dual de **Créditos** (vidas/intentos) y **Perlas** (recompensas cosméticas), flujo editorial de aprobación de contenidos, soporte multi-academia e historial completo mediante eliminación lógica.

> **Estado del proyecto:** Estandarizado y verificado (Fases 1–5 completadas, BD cargada en vivo y Manuales emitidos) bajo [PLAN_DE_CAMBIOS_CEREBRUM_SSOT.md](PLAN_DE_CAMBIOS_CEREBRUM_SSOT.md).

---

## 1. Roles del Sistema (4 Roles Oficiales)

1. **Administrador (`admin`):** Gestión global de la plataforma, cuentas, academias/licencias, plan base global (4 materias), banco de encuesta diagnóstica global, aprobación editorial y reportes globales. Sesión fija de **8 horas**.
2. **Academia (`academia`):** Institución educativa con panel propio, plan de estudios independiente (`id_academia`), licencias y cupos, asignación `N:M` de profesores a materias, matrícula continua de estudiantes afiliados, aprobación editorial institucional y reportes institucionales. Sesión fija de **8 horas**.
3. **Profesor (`profesor`):** Pertenece a una Academia (`1:N`) y se asigna a materias completas (`N:M`). Crea y edita temas, subtemas, niveles, recursos y preguntas (sujetos a aprobación de `admin` o `academia` en `revision_publicacion`). Sesión sin cierre automático (**Access Token 15m + Refresh Token persistente**).
4. **Estudiante (`estudiante`):** Puede ser **independiente** (`id_academia = NULL`, plan Gratuito con 20 créditos iniciales al verificar correo o plan Premium) o **afiliado** a una Academia (matrícula continua e intentos ilimitados). Sesión sin cierre automático (**Access Token 15m + Refresh Token persistente**).

---

## 2. Stack Tecnológico Oficial (MVP)

* **Frontend:** React 19 + Vite + React Router + Axios + Bootstrap 5 / Bootstrap Icons (Web Responsiva).
* **Backend:** Node.js + Express 5 + JWT (`jsonwebtoken`) + `bcryptjs` (coste `>= 10`) + `mysql2/promise`.
* **Base de Datos:** MySQL 8.x (`cerebrum`, `utf8mb4_unicode_ci`) administrada con **phpMyAdmin**.
* **Diagramación y Modelado:** Visual Paradigm (`Cerebrum.vpp`) + fuentes PlantUML/Mermaid.

### Alcance MVP vs. Fase 2
* **MVP:** Registro/Login por correo y contraseña, verificación de correo, recuperación por enlace o código, encuesta diagnóstica global de 15 preguntas (`4/4/4/3`), jerarquía `Materia -> Tema (intro obligatoria) -> Subtema -> Nivel (pool 30 en 3 bloques de 10, aprobación 8/10)`, créditos persistentes (`20` iniciales, 3 intentos gratis, `-2` desde intento 4+), perlas cosméticas (máx. `21` por nivel), Biblioteca Digital, suscripciones Premium (Mensual/Trimestral/Anual) e Institucional (Academia), pagos por pasarela y transferencia con comprobante, notificaciones in-app.
* **Fase 2 (fuera del MVP):** Anuncios publicitarios, recarga de créditos viendo videos, compra de paquetes de créditos (microtransacciones) y aplicación móvil nativa Android (`.apk`).

---

## 3. Estructura del Repositorio

```text
PROYECTO_CEREBRUM/
├── Base de datos/                  # Scripts SQL (cerebrum_v2.sql, cerebrum_v2_seed.sql) y Diccionario de Datos
├── ComponentesMetodologicos/       # Requerimientos (RF, RNF v2, IEEE830), Metodología, Costos y Normalización
├── Diagramas/S.GENERAL/            # Proyecto Visual Paradigm maestro, exportaciones y fuentes corregidas
├── Manuales/                       # Manual Técnico, Manual de Usuario e Informe de Auditoría Post-Corrección (PDF)
├── mockups/                        # Enlaces de diseño y presentación
├── React cerebrum/                 # Aplicación Web (Monorepo npm: backend + frontend)
│   ├── backend/                    # API REST Node.js + Express 5 + MySQL
│   └── frontend/                   # SPA React 19 + Vite + Bootstrap
├── REcolecciondeINF/               # Encuestas y tabulaciones de investigación
└── PLAN_DE_CAMBIOS_CEREBRUM_SSOT.md# Hoja de ruta maestra SSOT v1.0
```

---

## 4. Instalación y Arranque Local

```bash
# 1. Instalar dependencias de frontend y backend
cd "React cerebrum"
npm run install:all

# 2. Configurar variables de entorno en backend/.env (usar backend/.env.example como plantilla)
# PORT=4000, DB_HOST=localhost, DB_PORT=3306, DB_USER=root, DB_NAME=cerebrum, JWT_SECRET=...

# 3. Cargar Base de datos/cerebrum_v2.sql + cerebrum_v2_seed.sql en MySQL/phpMyAdmin (o ejecutar seeder Node)
npm run seed:backend

# 4. Iniciar backend y frontend en desarrollo
npm run dev:backend
npm run dev:frontend
```

---

## 5. Manuales y Evidencia de Auditoría

* [Manual Técnico (SSOT v1.0)](Manuales/MANUAL_TECNICO_CEREBRUM.docx)
* [Manual de Usuario (4 Roles)](Manuales/MANUAL_DE_USUARIO_CEREBRUM.docx)
* [Informe de Auditoría Integral — Estado Post-Corrección (PDF)](Manuales/Auditoria_Integral_CEREBRUM_POST_CORRECCION.pdf)
* [Diccionario de Datos Maestro (37 Entidades)](Base%20de%20datos/DICCIONARIO_DE_DATOS.md)
=======
# CEREBRUM v4.2 — Plataforma Web Escolar Optimizada
Plataforma educativa completa para grados **1° a 11°**, vendida como **software completo institucional**

## Novedades Clave v4.2
1. **Base de datos optimizada en almacenamiento y velocidad**
   - Tipos enteros exactos (`TINYINT`, `SMALLINT`, `MEDIUMINT`, `INT UNSIGNED`), `CHAR(60)` ASCII para hashes bcrypt, `ENUM(1B)` en `tipo_documento`, `VARCHAR` acotados en lugar de `TEXT` en preguntas/descripciones (tablas temporales en RAM), validación nativa `CHECK (JSON_VALID(...))` e índices compuestos de cobertura.
   - Cobertura curricular y **Encuesta Diagnóstica de 15 preguntas ABCD en todos los grados (`1°` a `11°`)** (1.995 preguntas semilla en total).
2. **Autorregistro Público Exclusivo de Estudiante (`/registro` → `/estudiante/diagnostico`):**
   - Cualquier estudiante nuevo puede crear su cuenta (`rol = 'estudiante'` fijo en backend; rechaza con `403` cualquier intento de elevar rol), elegir su curso `1°–11°`, quedar matriculado automáticamente e iniciar de inmediato su encuesta diagnóstica de 15 preguntas ABCD.
3. **Gestión Completa de Profesores desde Administración (`/admin/usuarios`):**
   - El Administrador crea cuentas de `profesor` con documento, teléfono, especialidad y asignaciones relacionales `profesor_materia` (materia + curso) en una sola operación, además de gestionar asignaciones en línea.
4. **UI/UX Moderna y Responsiva:**
   - Diseño unificado con tarjetas KPI, banners contextuales, menú lateral adaptable a móviles, barra de progreso en diagnósticos/evaluaciones y opciones ABCD interactivas.

## Arquitectura Relacional Directa por Rol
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
>>>>>>> 758b0fd877cbe4a710b4b448799d397ab7ec41ce

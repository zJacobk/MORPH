# Arquitectura de módulos y plan de trabajo

> Estado: **propuesta para aprobación del equipo** (14 de diciembre de 2026). Aplica la arquitectura base de
> [architecture.md](architecture.md) al alcance de [product.md](product.md), con el stack de [stack.md](stack.md).
> Nada de esto está implementado. Los paquetes y carpetas se crean **cuando llega el hito que los necesita**, no antes.

## Parte 1. Arquitectura

### 1.1 Idea central

MORPH es un **monolito modular**: un proceso Go con módulos de límites claros y una interfaz React. La regla de
dependencias es una sola: **todo depende del modelo de esquema neutral; el modelo no depende de nada.**

Hay tres decisiones que sostienen el resto:

1. **Instantánea primero.** Cada análisis parte de una _instantánea_ inmutable del esquema (el modelo neutral más sus estadísticas), leída una vez de la base. Las reglas, los diagramas y la IA trabajan sobre la instantánea, no sobre la base viva. Así los análisis son reproducibles, comparables entre fechas y comprobables sin base de datos.
2. **La IA propone operaciones, no SQL.** La IA devuelve una lista estructurada de **operaciones de cambio**, como `AddForeignKey` o `SplitTable`. Go las valida contra la instantánea y un **generador determinista** produce el SQL `up`/`down`: pasos propios para renombrados y movimiento de datos, más [pg-schema-diff](stack.md#6-código-libre-que-se-reutiliza) para el resto si la prueba técnica lo confirma. Así la IA no puede inventar columnas ni colar un `DROP` sin que se detecte. Además, el SQL siempre tiene el mismo estilo y se puede probar.
3. **Un único punto de salida hacia la IA.** Todo lo que se envía a un proveedor pasa por el **filtro de privacidad**, que aplica el nivel elegido (metadatos, muestras enmascaradas o datos completos), quita los secretos y genera la vista previa que ve el usuario.

### 1.2 Vista de componentes

```mermaid
flowchart TB
  subgraph UI["Interfaz React (apps/web/src/features)"]
    FC[connections] --- FE[explorer ER] --- FD[diagnostics] --- FQ[quality] --- FR[redesign] --- FS[settings]
  end
  UI -->|bindings generados| APP

  subgraph GO["Backend Go (internal/)"]
    APP[app: servicios expuestos a Wails]
    APP --> CON[connections]
    APP --> PG[postgres]
    APP --> DIA[diagnostics]
    APP --> QUA[quality]
    APP --> RED[redesign]
    APP --> AI[ai]
    APP --> ST[store]
    APP --> EXP[export]
    PG --> SCH[(schema: modelo neutral)]
    DIA --> SCH
    QUA --> SCH
    RED --> SCH
    AI --> SCH
    EXP --> SCH
    ST --> SCH
  end

  PG -->|pgx, solo lectura| DB[(PostgreSQL del usuario)]
  CON -->|llavero del SO| KR[[Secretos]]
  AI -->|filtro de privacidad| LLM[[Proveedor de IA del usuario]]
  ST --> SQ[(SQLite local)]
```

### 1.3 Módulos del backend (`internal/`)

| Paquete       | Responsabilidad                                                                                                                                                                                                  | Depende de      | Hito  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----- |
| `schema`      | Modelo neutral: `Snapshot`, `Table`, `Column`, `ForeignKey`, `Index`, `Privilege`, estadísticas. Funciones puras de consulta y comparación                                                                       | — (Go estándar) | H1    |
| `connections` | Perfiles de conexión, validación de entradas, `SecretStore` (llavero). La UI nunca recibe la contraseña de vuelta                                                                                                | `store`         | H1    |
| `postgres`    | Adaptador: abre sesiones **de solo lectura** con timeouts, lee `pg_catalog` → `schema.Snapshot`, ejecuta consultas de calidad, dialecto SQL para el generador                                                    | `schema`, pgx   | H1    |
| `store`       | SQLite local: conexiones (sin secretos), instantáneas, informes, propuestas e historial                                                                                                                          | `schema`        | H1    |
| `export`      | Instantánea → Mermaid, DBML; informe → Markdown/HTML                                                                                                                                                             | `schema`        | H1–H2 |
| `diagnostics` | Motor de reglas puras sobre la instantánea → `Finding` (regla, severidad, objetos, evidencia, consulta de verificación, explicación)                                                                             | `schema`        | H2    |
| `quality`     | Define las comprobaciones de datos (huérfanos, duplicados, nulos, dominio) y su SQL; las ejecuta a través de una interfaz `QueryRunner` con límites                                                              | `schema`        | H3    |
| `ai`          | Interfaz `Provider`, adaptadores (Anthropic, OpenAI-compatible, Google), **filtro de privacidad**, plantillas de prompt, esquemas JSON de salida                                                                 | `schema`        | H2–H4 |
| `redesign`    | Operaciones de cambio, validación contra la instantánea, aplicación al modelo (esquema destino), **generador SQL up/down** (pasos propios + pg-schema-diff), análisis de riesgo, validación en la base de prueba | `schema`        | H4    |
| `app`         | Fachadas finas expuestas a Wails: `ConnectionService`, `SchemaService`, `DiagnosticsService`, `QualityService`, `RedesignService`, `SettingsService`. Orquestan los casos de uso, gestionan trabajos y progreso  | todos           | todos |

**Reglas de dependencia** (comprobables en la revisión de PR):

- `schema` no importa nada del proyecto.
- `diagnostics`, `quality`, `redesign` y `ai` **no importan `postgres` ni pgx**. Reciben una instantánea o una interfaz pequeña definida en el consumidor, como `QueryRunner`. Así se prueban sin base de datos y el segundo motor solo añade un adaptador.
- Solo `app` y `main.go` conocen Wails.
- Solo `connections` toca los secretos. Ningún otro paquete recibe contraseñas y los errores salen sin ellas.

### 1.4 Módulos de la interfaz (`apps/web/src/`)

```text
app/                 Shell: navegación lateral, selector de conexión, tema, gestión de errores
lib/backend.ts       Único acceso a los bindings (ya existe)
features/
  connections/       Alta, prueba y lista de conexiones; nivel de privacidad por conexión
  explorer/          Diagrama ER (React Flow + elkjs), panel de tabla, búsqueda, exportar
  diagnostics/       Lista de hallazgos con filtros, detalle con evidencia y SQL de verificación
  quality/           Lanzar comprobaciones, coste estimado, progreso, cancelar, resultados
  redesign/          Objetivos del usuario, propuesta, diagrama antes/después, aceptar/rechazar, SQL up/down
  settings/          Proveedores de IA, claves, modelo local, vista previa de envíos
shared/
  ui/                Componentes base (shadcn/ui)
  diagram/           Envoltorio común de React Flow, reutilizado por explorer y redesign
```

### 1.5 Flujos principales

**Análisis (H1–H3):**

```mermaid
sequenceDiagram
  actor U as Usuario
  participant UI as React
  participant APP as app
  participant PG as postgres
  participant DIA as diagnostics
  participant QUA as quality
  participant ST as store
  U->>UI: Conectar y analizar
  UI->>APP: AnalyzeSchema(connectionID)
  APP->>PG: Introspect (sesión de solo lectura, statement_timeout)
  PG-->>APP: Snapshot
  APP->>ST: guardar instantánea
  APP->>DIA: Run(snapshot)
  DIA-->>APP: Findings
  APP-->>UI: instantánea + hallazgos (eventos de progreso)
  U->>UI: Revisar calidad de datos
  UI->>APP: RunQualityChecks(snapshotID, checks)
  APP->>QUA: plan (SQL + coste estimado)
  APP-->>UI: confirmar coste
  APP->>PG: ejecutar con límite y cancelación
  PG-->>APP: resultados
  APP-->>UI: hallazgos de calidad
```

**Rediseño (H4):**

```mermaid
flowchart LR
  S[Instantánea + hallazgos + objetivos del usuario] --> F[Filtro de privacidad + vista previa]
  F --> P[Proveedor de IA]
  P --> O[Propuesta: lista de operaciones JSON]
  O --> V{Validación en Go}
  V -->|referencias inválidas| P
  V -->|válida| M[Aplicar al modelo → esquema destino]
  M --> D[Diagrama antes/después]
  M --> G[Generador SQL up/down + riesgos]
  G --> X{Base de prueba opcional}
  X --> R[Revisión: aceptar o rechazar cada operación]
  R --> E[Exportar scripts SQL]
```

- Si la validación falla, se reintenta **una vez** devolviéndole los errores a la IA. Si vuelve a fallar, se muestra el error y no se muestra la propuesta.
- Las transformaciones de datos que el generador no sabe expresar se marcan como **pasos manuales** con una advertencia. Ejemplo: repartir `telefono1/telefono2` en una tabla nueva.

### 1.6 Seguridad incorporada en la arquitectura

- **Sesión de base de datos:**
  - `default_transaction_read_only = on`, `statement_timeout`, `lock_timeout` e `idle_in_transaction_session_timeout` en cada conexión;
  - `application_name = 'morph'`, para que el DBA la identifique;
  - se recomienda, además, un rol de base de datos de solo lectura.
- **Secretos:** se guardan en el llavero del sistema y nunca vuelven a la UI ni aparecen en registros, errores ni envíos a la IA.
- **IA:** pasa solo por el filtro de privacidad, se ve la vista previa antes del envío y el SQL generado nunca se ejecuta contra la base del usuario.
- **Modo web (fase posterior):** no se activa con bases reales hasta tener autenticación, autorización por recurso y aislamiento ([architecture.md](architecture.md)).

### 1.7 Contratos que se acuerdan en la semana 2

Son los únicos diseños que deben estar cerrados antes de trabajar en paralelo:

1. **`schema.Snapshot`:** tipos y campos del modelo neutral. Lo usan los tres integrantes.
2. **`diagnostics.Finding`:** formato de un hallazgo, compartido por las reglas, la calidad y la IA.
3. **`redesign.Operation`:** catálogo inicial de operaciones de cambio y su JSON (también el esquema de salida para la IA).
4. **Servicios de `app`:** nombres de métodos y estructuras expuestas, que son lo que generan los bindings.

## Parte 2. Orden de trabajo

### 2.1 Dependencias entre módulos

```mermaid
flowchart LR
  C0[Contratos + bases de prueba] --> SCH[schema]
  SCH --> PG[postgres: introspección]
  SCH --> DIA[diagnostics]
  SCH --> EXP[export]
  CON[connections + store] --> PG
  PG --> ER[UI explorer / ER]
  DIA --> UID[UI diagnostics]
  PG --> QUA[quality]
  SCH --> AI[ai + privacidad]
  DIA --> AI
  AI --> RED[redesign]
  SCH --> RED
  RED --> UIR[UI redesign]
```

**Camino crítico:** contratos → `schema` → introspección → diagnóstico → `redesign`. La capa `ai` **no** está en el
camino crítico: puede empezar en la semana 5 con instantáneas de prueba, sin esperar a H3.

### 2.2 Calendario (semestre de 16 semanas)

El detalle de cada fase, con sus subfases, tareas, responsables y criterios de salida, está en [phases.md](phases.md).

| Semanas | Fase                     | Resultado demostrable                                                                                                                                                          |
| ------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1–2     | **F0. Fundamentos**      | Spikes resueltos ([stack.md](stack.md) §7, incluido pg-schema-diff), contratos acordados, bases de prueba con problemas sembrados, guion de entrevistas y primeras entrevistas |
| 3–5     | **H1. Exploración**      | Conectar a PostgreSQL, ver el diagrama ER completo de Pagila y exportarlo a Mermaid/DBML                                                                                       |
| 6–8     | **H2. Diagnóstico**      | Informe estructural y de seguridad con evidencia; **primera prueba con usuarios** (semana 8)                                                                                   |
| 5–9     | IA base (en paralelo)    | Configurar proveedores (API key, Ollama), filtro de privacidad con vista previa, "explicar este hallazgo"                                                                      |
| 9–10    | **H3. Calidad de datos** | Comprobaciones con coste estimado, progreso y cancelación                                                                                                                      |
| 10–14   | **H4. Rediseño**         | Propuesta validada, diagrama antes/después, SQL `up`/`down` aplicado en una base de prueba                                                                                     |
| 15–16   | **Cierre**               | Segunda prueba con usuarios, corrección de errores, instaladores Windows/Linux, documentación, demo final                                                                      |

```mermaid
gantt
  dateFormat  X
  axisFormat  S%s
  section Equipo
  F0 Fundamentos        :0, 2
  H1 Exploración        :2, 5
  H2 Diagnóstico        :5, 8
  IA base (paralelo)    :4, 9
  H3 Calidad            :8, 10
  H4 Rediseño           :9, 14
  Cierre                :14, 16
```

**Si el tiempo se acaba:** H1 y H2 son innegociables. H3 se reduce a huérfanos y duplicados. H4 se reduce a un catálogo
corto de operaciones (FK, índices, PK, tipos) sin reparto de tablas.

## Parte 3. Organización del equipo (3 integrantes)

### 3.1 Roles por área, con responsable y suplente

Cada área tiene **un responsable**, que decide y responde por ella, y **un suplente**, que revisa sus PR y puede continuar el
trabajo si el responsable falta. Nadie trabaja solo en un área.

| Rol                                      | Responsable de                                                                                                           | Suplente de |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------- |
| **P1 · Motor de datos (Go)**             | `schema`, `postgres`, `diagnostics`, `quality`, generador SQL de `redesign`, bases de prueba                             | P3          |
| **P2 · Interfaz y experiencia (React)**  | Shell, `features/*`, diagrama ER, visor SQL, accesibilidad, **pruebas con usuarios**, diseño                             | P1          |
| **P3 · IA, plataforma y seguridad (Go)** | `ai` y filtro de privacidad, operaciones y validación de `redesign`, `connections`, `store`, `export`, CI e instaladores | P2          |

**Reparto por fase:**

| Fase   | P1 · Motor de datos                                                            | P2 · Interfaz                                         | P3 · IA y plataforma                                                         |
| ------ | ------------------------------------------------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| F0     | Spikes de introspección y pg-schema-diff, bases de prueba, `schema` (borrador) | Spike React Flow + elkjs, guion de entrevistas        | Spikes de llavero, pg_query_go y salida estructurada; arreglar bindings y CI |
| H1     | `postgres` (introspección) + `schema`                                          | Conexiones + explorador ER                            | `connections`, `store`, `export` (Mermaid/DBML)                              |
| H2     | Reglas de `diagnostics` (estructura + seguridad)                               | Pantalla de hallazgos, informe; prueba con usuarios   | `ai`: proveedores, privacidad, vista previa, "explicar hallazgo"             |
| H3     | `quality` + ejecución segura en `postgres`                                     | Pantalla de calidad (coste, progreso, cancelar)       | Esquema de `redesign.Operation`, prompts y validación                        |
| H4     | Generador `up`/`down` (pg-schema-diff + pasos propios), base de prueba         | Pantalla de rediseño: antes/después, aceptar/rechazar | Flujo IA → propuesta → validación → reintento                                |
| Cierre | Rendimiento y casos límite                                                     | Pulido, accesibilidad, segunda prueba con usuarios    | Instaladores, documentación, demo                                            |

### 3.2 Forma de trabajo

**Planificación y seguimiento**

- **Tablero de GitHub Projects** con las columnas _Por hacer → En curso → En revisión → Hecho_. Cada tarea es un issue con criterios de aceptación (las plantillas ya existen en `.github/ISSUE_TEMPLATE`) y una etiqueta de hito (`H1`…`H4`) y de área (`backend`, `ui`, `ia`).
- **Lunes (30 min):** planificación semanal. Cada persona elige como máximo 2 issues y se revisan los bloqueos.
- **Diario asíncrono** en el chat del equipo: qué hice, qué haré y qué me bloquea.
- **Fin de cada hito:** demo interna de 20 minutos con la aplicación real (no con capturas) y una retrospectiva de 10 minutos.

**Código** (amplía [CONTRIBUTING.md](../CONTRIBUTING.md))

- Ramas cortas (`feat/`, `fix/`, `docs/`) de 1 a 3 días, PR pequeños (orientativo: menos de 400 líneas) y **revisión del suplente**.
- **Definición de "hecho":**
  - `npm run check` en verde y CI en verde en Ubuntu y Windows;
  - pruebas del comportamiento nuevo;
  - bindings regenerados si cambia el contrato;
  - documentación actualizada si cambia una decisión;
  - demo posible desde la aplicación.
- **Contratos primero:** un cambio en `schema.Snapshot`, `Finding`, `Operation` o en los servicios de `app` se acuerda en un issue antes del PR, porque afecta a los tres.
- **Decisiones (ADR):** cada decisión no trivial (p. ej. el resultado de un spike) se documenta en `docs/adr/NNNN-titulo.md`, con contexto, decisión, alternativas y cuándo revisarla, como pide [docs/AGENTS.md](AGENTS.md).

**Para no bloquearse entre áreas**

- P2 no espera al backend: trabaja con **instantáneas de ejemplo en JSON** exportadas por P1 en la semana 3.
- P3 desarrolla `ai` con instantáneas y hallazgos de las bases de prueba, sin depender de H3.
- La integración se hace al final de cada semana sobre `main`, no al final del hito.

### 3.3 Validación con usuarios (asignada a P2, con apoyo de todos)

| Semana | Actividad                                                                                                                         | Hipótesis ([product.md](product.md) §10) |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1–3    | 5–8 entrevistas: 3 desarrolladores backend, 2 DBA, 2 estudiantes                                                                  | 1, 3, 4, 5                               |
| 8      | Prueba de uso del prototipo H1+H2 con una base con problemas sembrados (tiempo hasta el primer valor, confianza en los hallazgos) | 1, 2                                     |
| 15     | Prueba del flujo completo, rediseño incluido; cuestionario de utilidad (métricas de §9)                                           | 2, 3, 4                                  |

Si las entrevistas contradicen una hipótesis, el equipo ajusta el alcance de H3/H4 en la planificación del lunes y lo
anota en `product.md`.

### 3.4 Riesgos del plan

| Riesgo                                           | Señal temprana                             | Respuesta                                                                  |
| ------------------------------------------------ | ------------------------------------------ | -------------------------------------------------------------------------- |
| El modelo `schema` cambia mucho tras la semana 2 | PR que tocan `schema` en cada hito         | Congelar campos; añadir sin romper; revisar entre los tres                 |
| P2 sobrecargado (todas las pantallas)            | Issues de UI acumulados en "Por hacer"     | P3 toma la pantalla de ajustes de IA; componentes compartidos en `shared/` |
| H4 se alarga                                     | El generador no está listo en la semana 12 | Reducir el catálogo de operaciones (ver 2.2)                               |
| Problemas de compilación nativa (cgo, WebKitGTK) | CI rojo en un sistema                      | Resolver en la F0; plan B del spike                                        |
| Una persona no disponible                        | Issues sin movimiento durante 3 días       | El suplente continúa; para eso existe el rol                               |

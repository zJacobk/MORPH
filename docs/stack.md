# Stack tecnológico de MORPH

> Estado: **propuesta para aprobación del equipo** (14 de diciembre de 2026). Desarrolla la base de
> [architecture.md](architecture.md) para el alcance de [product.md](product.md). Las bibliotecas marcadas como
> _spike_ se confirman con una prueba corta en la fase 0 antes de adoptarlas.
> Las puntuaciones son juicios de ingeniería del equipo, no mediciones.

## 1. Qué le exige el producto al stack

Las decisiones salen de los requisitos de [product.md](product.md), no de preferencias:

| #   | Requisito                                                                   | Consecuencia técnica                                                         |
| --- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| R1  | Escritorio Windows/Linux primero y versión web después, sin reescribir      | Una sola interfaz y un solo backend que sirvan a los dos destinos            |
| R2  | Leer a fondo el catálogo de PostgreSQL y ejecutar consultas de solo lectura | Driver de PostgreSQL maduro, con control de timeouts y cancelación           |
| R3  | Validar SQL generado (por reglas o por IA) antes de mostrarlo               | Parser de SQL con el dialecto real de PostgreSQL                             |
| R4  | Diagrama ER interactivo con ~100–300 tablas                                 | Biblioteca de grafos con nodos personalizables y layout automático           |
| R5  | Varios proveedores de IA: API key, modelo local, OAuth y modo sin IA        | Una capa propia y delgada sobre los SDK oficiales, con salidas estructuradas |
| R6  | Credenciales seguras en el equipo del usuario                               | Almacén de secretos del sistema operativo                                    |
| R7  | Equipo de 3 personas, un semestre                                           | Pocas piezas, herramientas conocidas, compilación y CI simples               |
| R8  | Distribución sencilla                                                       | Binario pequeño, sin runtimes que el usuario tenga que instalar              |

## 2. Resumen de la propuesta

| Capa                   | Elección                                                               | Alternativa principal descartada |
| ---------------------- | ---------------------------------------------------------------------- | -------------------------------- |
| Lenguaje backend       | **Go**                                                                 | TypeScript (Node)                |
| Contenedor de app      | **Wails 3** (escritorio + modo servidor)                               | Electron                         |
| Interfaz               | **React + TypeScript + Vite**                                          | Svelte                           |
| Driver PostgreSQL      | **pgx v5**                                                             | `database/sql` + `lib/pq`        |
| Introspección          | **Consultas propias a `pg_catalog`**                                   | Biblioteca de Atlas              |
| Parser/validación SQL  | **pg_query_go** (parser real de PostgreSQL) — _spike_                  | Solo base de prueba (shadow DB)  |
| Generador de migración | **stripe/pg-schema-diff** como biblioteca — _spike_                    | Generador propio                 |
| Diagrama ER            | **React Flow (@xyflow/react) + elkjs**                                 | Cytoscape.js                     |
| Visor SQL              | **CodeMirror 6**                                                       | Monaco                           |
| Componentes UI         | **shadcn/ui (Radix) + Tailwind CSS**                                   | Mantine                          |
| Estado en la UI        | Estado local de React; **TanStack Query** solo cuando haga falta caché | Redux Toolkit                    |
| Persistencia local     | **SQLite con `modernc.org/sqlite`** (sin cgo)                          | Archivos JSON                    |
| Secretos               | **Llavero del SO (`zalando/go-keyring`)** — _spike_ en Linux           | Archivo cifrado propio           |
| IA                     | **Interfaz `Provider` propia + SDK oficiales**                         | LangChainGo / Genkit             |
| Pruebas Go             | `testing` + **testcontainers-go** (PostgreSQL real)                    | Mocks del driver                 |
| Pruebas UI             | **Vitest + Testing Library**; Playwright al final                      | Jest                             |
| CI                     | GitHub Actions (ya existe: Ubuntu + Windows)                           | —                                |

## 3. Backend y plataforma: comparativa completa

### 3.1 Opciones evaluadas

| Opción                        | Descripción                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| **A. Go + Wails 3 + React**   | Stack actual: un binario Go con WebView del sistema; el mismo código compila en modo servidor |
| **B. TypeScript en todo**     | Electron + Node (`pg`) + React; para la web, el backend Node se separa como servidor          |
| **C. Rust + Tauri 2 + React** | Backend Rust (`sqlx`/`tokio-postgres`) con WebView del sistema                                |
| **D. Python + React**         | FastAPI + React; para escritorio, pywebview o PyInstaller                                     |
| **E. JVM (Kotlin/Java)**      | Spring o Ktor + React, o Compose Desktop; JDBC + SchemaCrawler                                |
| **F. .NET (C#)**              | Avalonia (escritorio) o Blazor; Npgsql                                                        |

### 3.2 Matriz de decisión (1 = malo, 5 = excelente)

| Criterio (peso)                                     | A Go+Wails | B TS+Electron | C Rust+Tauri | D Python |  E JVM  | F .NET  |
| --------------------------------------------------- | :--------: | :-----------: | :----------: | :------: | :-----: | :-----: |
| Escritorio + web con un solo código (20 %)          |     5      |       4       |      3       |    3     |    3    |    3    |
| Encaje con PostgreSQL y SQL: driver y parser (20 %) |     5      |       4       |      4       |    5     |    5    |    4    |
| Productividad de 3 personas en un semestre (20 %)   |     4      |       5       |      2       |    4     |    3    |    3    |
| Distribución: tamaño, sin runtime, arranque (10 %)  |     5      |       2       |      5       |    2     |    2    |    3    |
| Seguridad y control de recursos (10 %)              |     4      |       3       |      5       |    3     |    4    |    4    |
| Ecosistema de UI y diagramas (10 %)                 |     5      |       5       |      5       |    5     |    4    |    3    |
| Madurez y riesgo del framework (10 %)               |     3      |       5       |      4       |    4     |    5    |    4    |
| **Puntuación ponderada**                            |  **4,5**   |    **4,1**    |   **3,7**    | **3,8**  | **3,7** | **3,4** |

### 3.3 Análisis por opción

**A. Go + Wails 3 + React (recomendada).**

- _A favor:_
  - Un binario compila para escritorio y, con `-tags server`, para web: cubre R1 sin una segunda API.
  - pgx es probablemente el mejor driver de PostgreSQL de cualquier ecosistema: protocolo nativo, cancelación con `context`, tipos de PostgreSQL y `COPY`.
  - pg_query_go usa el parser real de PostgreSQL.
  - La concurrencia con goroutines encaja con análisis cancelables y con progreso.
  - Binarios pequeños y sin runtime que instalar.
  - Los SDK oficiales de IA existen en Go.
- _En contra:_
  - Wails 3 tiene una comunidad más pequeña que Electron.
  - En Linux depende de WebKitGTK 6.0, una dependencia que ya nos afectó (ver [development.md](development.md)).
  - El WebView difiere entre sistemas: WebView2 en Windows y WebKitGTK en Linux.
- _Mitigación:_ la UI es React estándar y el backend es Go puro. Si Wails fallara, se migra a un servidor HTTP Go + navegador, o a Electron, sin reescribir la lógica.

**B. TypeScript en todo (Electron + Node).** Es la alternativa más seria.

- _A favor:_
  - Un solo lenguaje para los tres integrantes.
  - El ecosistema más grande y Electron muy maduro.
  - El Chromium empaquetado se renderiza igual en todos los sistemas.
- _En contra:_
  - Instaladores de unos 100 MB y un consumo alto de memoria.
  - El modelo de seguridad de Electron (aislar el renderer, IPC) exige disciplina.
  - En Node no hay un equivalente directo de pg_query_go igual de mantenido; existen bindings de libpg_query, pero son menos usados.
  - Para la web hay que separar igualmente un servidor.
- _Ganaría si…_ el equipo no supiera Go y sí TypeScript. El propietario ya eligió Go, así que no compensa cambiar.

**C. Rust + Tauri 2.**

- _A favor:_ binarios mínimos, el mejor modelo de permisos y alto rendimiento.
- _En contra:_ la curva de aprendizaje de Rust (propiedad, async) es el mayor riesgo para un semestre con 3 personas.
- Tauri también usa WebKitGTK en Linux, así que no elimina ese problema.
- Un backend Go como _sidecar_ añadiría un segundo proceso y un puente propio. Ya se descartó en [architecture.md](architecture.md).

**D. Python (FastAPI + React).**

- _A favor:_ el mejor ecosistema de datos e IA: `sqlglot` y `pglast` para SQL, y pandas para perfilar datos.
- _En contra:_
  - Distribuir escritorio con PyInstaller da binarios grandes y falsos positivos de antivirus en Windows.
  - Hay que gestionar un intérprete.
  - El tipado es más débil para un contrato compartido con la UI.
- Encaja mejor en un producto solo web.

**E. JVM (Kotlin/Java).**

- _A favor:_ JDBC expone metadatos muy completos, y **SchemaCrawler** resuelve gran parte de la introspección y los diagramas. Es la referencia del dominio y conviene estudiarlo.
- _En contra:_ runtime pesado, arranque lento, empaquetado con jlink/jpackage y una UI de escritorio poco atractiva (JavaFX/Compose) o una SPA aparte.

**F. .NET (C#).**

- _A favor:_ Npgsql es excelente y Avalonia funciona en Linux.
- _En contra:_ compartir la UI entre escritorio y web obliga a Blazor o a una SPA aparte, y el ecosistema de diagramas interactivos es menor que el de JavaScript.

**Conclusión:** A gana porque es la única opción que cumple R1 de forma nativa y R2/R3 con las mejores bibliotecas del dominio, sin
añadir un segundo lenguaje ni un runtime. Su punto débil, la madurez de Wails, tiene una salida barata.

## 4. Interfaz: comparativas

### 4.1 Framework

| Framework | Diagramas de grafos                     | Ecosistema/componentes | Curva | Veredicto                                                   |
| --------- | --------------------------------------- | ---------------------- | ----- | ----------------------------------------------------------- |
| **React** | React Flow (el más completo)            | El mayor               | Media | **Elegido**: ya está en el repo y tiene el mejor ecosistema |
| Svelte    | Svelte Flow (mismo autor, más reciente) | Menor                  | Baja  | Viable; menos componentes y ejemplos                        |
| Vue       | Vue Flow (comunidad)                    | Grande                 | Baja  | Viable; el ecosistema de grafos depende de la comunidad     |
| Angular   | Integraciones genéricas                 | Grande                 | Alta  | Demasiada estructura para 3 personas                        |
| Solid     | Escaso                                  | Pequeño                | Media | Riesgo de ecosistema                                        |

### 4.2 Diagrama ER (requisito R4, el más crítico de la UI)

| Biblioteca             | Nodos personalizados (tabla con columnas) | Layout automático                          | Rendimiento con cientos de nodos     | Licencia                       |
| ---------------------- | ----------------------------------------- | ------------------------------------------ | ------------------------------------ | ------------------------------ |
| **React Flow + elkjs** | Sí, son componentes React                 | Sí, con ELK (puertos, aristas ortogonales) | Bueno, con render solo de lo visible | MIT / EPL-2.0                  |
| Cytoscape.js           | Limitado (canvas)                         | Sí, varios layouts                         | Muy bueno                            | MIT                            |
| JointJS                | Sí                                        | Con plugins                                | Bueno                                | Núcleo MPL; JointJS+ comercial |
| GoJS                   | Sí, excelente                             | Sí                                         | Muy bueno                            | Comercial                      |
| D3                     | Todo a mano                               | A mano                                     | Depende                              | ISC                            |
| Mermaid (render)       | No interactivo                            | Sí, estático                               | Pobre con muchas tablas              | MIT                            |

**Elección: React Flow + elkjs.** Cada tabla es un componente React normal: columnas, iconos de PK/FK y resaltado de
hallazgos. ELK calcula un layout con puertos por columna, lo que da aristas legibles. Mermaid y DBML se usan solo como
**formatos de exportación**, generados en Go.

### 4.3 Resto de la interfaz

- **Visor/editor SQL:** **CodeMirror 6**, que es ligero, modular y tiene un dialecto de PostgreSQL. Monaco aporta la experiencia de VS Code, pero pesa varios MB y es más difícil de integrar en un WebView.
- **Componentes:** **shadcn/ui + Tailwind**. Los componentes accesibles de Radix se copian al repositorio y se pueden modificar sin depender de una versión externa. _Alternativa:_ Mantine, más rápido de empezar pero con un estilo más difícil de personalizar. MUI y Ant Design son pesados y tienen una estética muy reconocible.
- **Estado:** según [apps/web/AGENTS.md](../apps/web/AGENTS.md), primero estado local. Se añade **TanStack Query** cuando haya varias pantallas que lean los mismos datos del backend (probable en H2). No se necesita Redux.
- **Navegación:** con 5 o 6 pantallas, un estado de vista simple basta al principio; React Router solo si aparecen URL profundas en la web.
- **Pruebas:** **Vitest** (nativo de Vite) + Testing Library; **Playwright** para un recorrido completo antes de la entrega.

## 5. Backend: comparativas por pieza

### 5.1 Acceso a PostgreSQL

| Opción                      | Pros                                                                            | Contras                                     |
| --------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------- |
| **pgx v5 (nativo)**         | Tipos de PostgreSQL, cancelación, pool, `statement_timeout` por sesión, notices | Atado a PostgreSQL (lo aceptamos en el MVP) |
| `database/sql` + pgx stdlib | API genérica, útil si llegan más motores                                        | Pierde tipos y control específicos          |
| `lib/pq`                    | Clásico                                                                         | En modo mantenimiento                       |

pgx se usa solo dentro del adaptador `postgres`. Cuando llegue MySQL habrá otro adaptador con su propio driver, y el resto del
sistema solo verá el modelo de esquema neutral.

### 5.2 Introspección del esquema

| Opción                                 | Veredicto                                                                                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Consultas propias a `pg_catalog`**   | **Elegida.** Control total y acceso a lo que necesitamos: estadísticas (`pg_stats`, `pg_class.reltuples`), privilegios (`aclexplode`), RLS y comentarios    |
| Solo `information_schema`              | Portable, pero omite índices, estadísticas, RLS y detalles de PostgreSQL                                                                                    |
| Biblioteca de Atlas (`ariga.io/atlas`) | Inspección y diff maduros; pero añade un modelo ajeno y algunas capacidades avanzadas son de su edición comercial. Se puede reconsiderar para el multimotor |
| SchemaCrawler                          | Es la referencia del dominio, pero es Java. Sirve para comparar resultados, no como dependencia                                                             |

### 5.3 Validación del SQL generado

Se combinan dos capas:

1. **pg_query_go** comprueba la sintaxis con el parser real de PostgreSQL y permite recorrer el árbol, por ejemplo para detectar `DROP` o `TRUNCATE` y marcarlos como riesgo. Usa cgo: el _spike_ de la fase 0 debe confirmar que compila en Windows (MinGW) y en CI. _Plan B:_ prescindir del parser y validar solo con la base de prueba.
2. **Base de prueba (shadow DB):** aplicar `up` y luego `down` en una base PostgreSQL desechable (Docker o una indicada por el usuario). Es la validación más fuerte y es la que usa el criterio de aceptación de H4. Si se adopta pg-schema-diff, deja de ser opcional en H4, porque la biblioteca la necesita para generar el plan.

### 5.4 Persistencia local, secretos y trabajos

- **SQLite con `modernc.org/sqlite`:** Go puro y sin cgo, así que compila igual en Windows y Linux. Guarda conexiones (sin contraseñas), instantáneas de esquema, informes e historial. _Descartados:_ `mattn/go-sqlite3` (cgo), bbolt (clave-valor, incómodo para consultas) y JSON (sin consultas ni integridad).
- **Secretos:** **`zalando/go-keyring`** usa el Administrador de credenciales en Windows y Secret Service en Linux. _Riesgo:_ algunos escritorios Linux no tienen Secret Service. El _spike_ define el plan B: un archivo cifrado con una frase de paso (estilo `99designs/keyring`). En el futuro modo web, los secretos irán a un almacén del servidor, por usuario.
- **Trabajos largos:** goroutines con `context.Context`, para cancelar, y eventos de Wails para el progreso. No hace falta una cola de trabajos mientras todo corre en el equipo del usuario.

### 5.5 Integración con IA

| Opción                                         | Pros                                                                           | Contras                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| **Interfaz `Provider` propia + SDK oficiales** | Mínima, controlable y testeable; el filtro de privacidad está en un solo punto | Hay que escribir 2 o 3 adaptadores                                          |
| LangChainGo                                    | Muchas integraciones                                                           | Abstracciones amplias (cadenas, agentes) que no necesitamos; más superficie |
| Genkit (Go)                                    | Flujos, trazas, varios proveedores                                             | Es un framework entero para un caso que solo necesita salida estructurada   |
| HTTP a mano                                    | Cero dependencias                                                              | Reimplementar reintentos, streaming y errores de cada proveedor             |

Adaptadores previstos:

1. **Anthropic** con `anthropic-sdk-go`.
2. **OpenAI** con `openai-go`. El mismo adaptador cubre los **endpoints compatibles con OpenAI**: Ollama, LM Studio, OpenRouter y vLLM, es decir, modelos locales y OAuth vía OpenRouter.
3. **Google** con su SDK `genai` para Go.

La interfaz necesita solo dos operaciones:

- **generación con salida estructurada** (JSON Schema), para propuestas y explicaciones;
- **streaming de texto**, para explicaciones largas.

Las respuestas se validan siempre en Go contra el esquema, porque algunos endpoints compatibles respetan el formato solo parcialmente.
No se fijan modelos en el código: el usuario elige el proveedor y el modelo, como indica [AGENTS.md](../AGENTS.md).

**Opción para la fase 2: servidor MCP.** Exponer MORPH como servidor del _Model Context Protocol_ (con el SDK oficial de Go)
permitiría a un usuario usar **su suscripción** desde su cliente de IA (Claude Desktop, ChatGPT y otros), con MORPH
entregando solo los metadatos permitidos. Es la vía realista para el "inicio de sesión con la IA" que las suscripciones de
consumo no ofrecen por API.

### 5.6 Pruebas del backend

- **testcontainers-go** levanta PostgreSQL real en las pruebas de integración: catálogo, reglas, calidad y aplicar migraciones. Se ejecutan en el job de Ubuntu del CI, porque los runners de Windows no ejecutan contenedores Linux.
- **Bases de prueba versionadas** en `testdata/`:
  - una base "sana";
  - una con **problemas sembrados** (sin PK, FK faltantes, huérfanos, duplicados, permisos a `PUBLIC`, columnas `telefono1/telefono2`);
  - una de ejemplo conocida (p. ej. Pagila) para medir el rendimiento del diagrama.
- **Pruebas puras** sin base de datos para reglas, generación de SQL y filtro de privacidad, que son la mayoría.

## 6. Código libre que se reutiliza

**Decisión: no partir de un repositorio existente (fork), pero sí reutilizar piezas concretas.** Ningún proyecto libre
cubre MORPH con nuestro stack y una licencia compatible. Sí hay bibliotecas y catálogos de reglas que ahorran semanas
en las partes más difíciles: las reglas de H2 y el generador de migraciones de H4. Revisado el 14 de diciembre de 2026
(licencia y actividad en GitHub).

### 6.1 Qué se reutiliza y cómo

| Proyecto                                                                      | Licencia                    | Uso                                                                       | Aporta                                                                                                                                                                                    | Condiciones                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [stripe/pg-schema-diff](https://github.com/stripe/pg-schema-diff) (Go)        | MIT                         | **Dependencia** del generador de H4 si se confirma en la prueba técnica   | Compara el esquema actual con el destino y genera un plan de migración marcando riesgos (`INDEX_BUILD`, `INDEX_DROPPED`…); antes valida el plan en una base temporal                      | Necesita una base temporal; trata un renombrado como borrar y crear (perdería datos); de los tipos propios solo admite enum; el README declara PostgreSQL 14–17 y no menciona migraciones `down` |
| [mfvanek/pg-index-health-sql](https://github.com/mfvanek/pg-index-health-sql) | Apache-2.0                  | **Adaptar** sus consultas al catálogo de reglas de H2                     | 54 comprobaciones: tablas sin PK, FK sin índice, índices duplicados, solapados o sin uso, FK con tipos distintos, tablas sin relaciones, columnas con nombres incrementales, FK cíclicas… | Citar la fuente y conservar el aviso de licencia; declara PostgreSQL 15+                                                                                                                         |
| [supabase/splinter](https://github.com/supabase/splinter)                     | PostgreSQL                  | **Adaptar solo las reglas genéricas** de seguridad y mantenimiento        | `security_definer_view`, `function_search_path_mutable`, `extension_in_public`, RLS activado sin políticas, `autovacuum_disabled`…                                                        | Descartar las reglas exclusivas de Supabase (`auth`, `anon`, `pg_graphql`, API); declara PostgreSQL 15+                                                                                          |
| [k1LoW/tbls](https://github.com/k1LoW/tbls) (Go)                              | MIT                         | **Referencia** para las consultas de introspección y para su formato JSON | Consultas de catálogo probadas; un JSON documentado que podría servir para importar y exportar esquemas con otras herramientas                                                            | Si se copia código, citar la fuente                                                                                                                                                              |
| xyflow, elkjs, pgx, pg_query_go                                               | MIT / EPL-2.0 / MIT / BSD-3 | Dependencias (§2)                                                         | —                                                                                                                                                                                         | elkjs se usa sin modificar                                                                                                                                                                       |

**Cómo encajan las consultas con la arquitectura:** las consultas de pg-index-health y splinter se ejecutan contra la base
viva, pero MORPH analiza una instantánea. Por eso:

- las reglas **estructurales** se reescriben en Go sobre `schema.Snapshot`, tomando las consultas como especificación y como prueba;
- las que dependen de **estadísticas** (índices sin uso, bloat, autovacuum) se ejecutan durante la introspección y su resultado se guarda en la instantánea.

**Atribución:** cuando entre el primer código o consulta adaptada, se crea `THIRD_PARTY_NOTICES.md` en la raíz con el
proyecto, la licencia y los archivos afectados. Cada regla adaptada indica su origen en un comentario.

### 6.2 Qué se descarta

| Proyecto                                 | Motivo                                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ChartDB, drawDB                          | **AGPL-3.0**: copiar código obligaría a publicar MORPH bajo AGPL. Además son editores de diagramas sin análisis. Solo sirven como referencia de experiencia de uso |
| Liam ERD                                 | Apache-2.0, pero su visor no se publica como paquete reutilizable y está atado a su aplicación. Solo referencia                                                    |
| Atlas                                    | Hace lo mismo que pg-schema-diff con más complejidad, y algunas funciones son de su edición comercial                                                              |
| Bytebase                                 | Licencia propia, no es software libre estándar                                                                                                                     |
| Azimutt                                  | Elm y Elixir, fuera de nuestro stack                                                                                                                               |
| SchemaSpy, SchemaCrawler, Squawk, PgHero | Java, Rust y Ruby. Referencia: relaciones implícitas (SchemaSpy) y riesgos de migración (Squawk)                                                                   |

### 6.3 Versiones de PostgreSQL soportadas

**Propuesta: PostgreSQL 15 o superior.** Coincide con lo que declaran pg-index-health-sql y splinter, y las versiones
anteriores ya no tienen soporte oficial del proyecto PostgreSQL. **Riesgo:** el README de pg-schema-diff declara
soporte hasta la 17; la prueba técnica debe confirmar si funciona con las versiones más recientes (18 y 19).

## 7. Riesgos del stack y spikes de la fase 0

| Spike (≤ 2 días cada uno)                                 | Pregunta a responder                                                                                                               | Si falla                                              |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| React Flow + elkjs con 150 tablas en WebKitGTK y WebView2 | ¿Se mueve con fluidez? ¿Cuánto tarda el layout?                                                                                    | Layout en un Web Worker; agrupar por esquema          |
| pg_query_go en Windows y CI                               | ¿Compila con cgo en ambos sistemas?                                                                                                | Validar solo con la base de prueba                    |
| go-keyring en Linux sin GNOME/KDE                         | ¿Hay Secret Service? ¿Qué pasa si no?                                                                                              | Archivo cifrado con frase de paso                     |
| Salida estructurada con Ollama + un proveedor en la nube  | ¿Devuelven JSON válido para el esquema de propuestas?                                                                              | Reintento con el error; simplificar el esquema        |
| pg-schema-diff como generador de H4                       | ¿Genera bien el plan con PostgreSQL 15 a 19? ¿Se obtiene el `down` invirtiendo la comparación? ¿Cuánto tarda con la base temporal? | Generador propio con un catálogo corto de operaciones |
| Introspección de Pagila con pgx                           | ¿El modelo neutral cubre tablas, FK, índices, vistas y privilegios?                                                                | Ajustar el modelo antes de H1                         |

## 8. Cuándo revisar estas decisiones

- **Wails:** si el WebView bloquea requisitos (rendimiento del diagrama, impresión) o si hace falta una API pública para terceros.
- **Introspección propia:** al añadir un segundo motor, reevaluar Atlas u otra biblioteca multimotor.
- **SQLite local:** al lanzar la web multiusuario, migrar el almacenamiento del servidor a PostgreSQL.
- **Capa de IA propia:** si aparecen agentes con herramientas o flujos de varios pasos, evaluar un framework.

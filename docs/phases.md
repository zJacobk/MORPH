# Fases y subfases de desarrollo

> Estado: **propuesta para aprobación del equipo** (14 de diciembre de 2026). Desarrolla el calendario de
> [plan.md](plan.md) §2.2 a partir de [product.md](product.md) y [stack.md](stack.md). Nada de esto está implementado.

## Cómo leer este documento

- **Fase:** bloque con un resultado que se puede demostrar con la aplicación real. Termina en una **puerta**: una lista de criterios que deben cumplirse para pasar a la siguiente.
- **Subfase:** unidad de trabajo de 1 a 2 semanas con un responsable, que se convierte en uno o varios issues del tablero.
- **Responsables:** P1 = motor de datos (Go), P2 = interfaz y usuarios (React), P3 = IA, plataforma y seguridad (Go). Ver [plan.md](plan.md) §3.
- Semanas contadas desde el inicio del semestre (S1–S16).

### Lógica del orden

El orden sale de las dependencias, no del gusto:

1. **Nada funciona sin el modelo de esquema.** Por eso la fase 0 cierra los contratos y la fase 1 los llena con datos reales.
2. **El diagnóstico (H2) es el núcleo del valor** y funciona sin IA. Si el semestre se torciera, H1 + H2 ya son un producto útil.
3. **La IA va en paralelo y no en el camino crítico:** necesita instantáneas y hallazgos, no la calidad de datos.
4. **La calidad de datos (H3) va antes que el rediseño** porque es la primera fase que consulta datos reales. Valida las protecciones (solo lectura, timeouts, cancelación) antes de mandar a la IA nada que no sean metadatos.
5. **El rediseño (H4) va al final** porque usa todo lo anterior: instantánea, hallazgos, IA, privacidad y base de prueba.

```mermaid
gantt
  dateFormat  X
  axisFormat  S%s
  section Fases
  F0 Fundamentos             :0, 2
  H1 Exploración             :2, 5
  H2 Diagnóstico             :5, 8
  H3 Calidad de datos        :8, 10
  H4 Rediseño                :9, 14
  Cierre                     :14, 16
  section En paralelo
  IA base                    :4, 9
  Investigación con usuarios :0, 3
  Prueba con usuarios 1      :7, 8
  Prueba con usuarios 2      :14, 15
```

---

## F0. Fundamentos (S1–S2)

**Objetivo:** eliminar las incertidumbres técnicas y acordar los contratos antes de trabajar en paralelo.

| Subfase                             | Semana | Resp.    | Trabajo                                                                                                                                                                                                                                           | Entregable                                                      |
| ----------------------------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **F0.1 Puesta en marcha**           | S1     | P3       | Regenerar los bindings pendientes del renombrado; CI en verde; tablero de GitHub Projects con etiquetas de hito y área; plantilla de ADR en `docs/adr/`; invitar al equipo y proteger `main`                                                      | CI verde en `main`, tablero listo                               |
| **F0.2 Pruebas técnicas (spikes)**  | S1–S2  | Todos    | Las seis de [stack.md](stack.md) §7: React Flow + elkjs con 150 tablas (P2), introspección de Pagila (P1), pg-schema-diff (P1), pg_query_go en Windows (P3), llavero en Linux (P3), salida estructurada con Ollama y un proveedor en la nube (P3) | Un ADR por prueba: resultado, decisión y plan B si falló        |
| **F0.3 Contratos**                  | S2     | Los tres | Primera versión de `schema.Snapshot`, `diagnostics.Finding`, `redesign.Operation` y los servicios de `app` ([plan.md](plan.md) §1.7)                                                                                                              | PR con los tipos Go, revisado por los tres                      |
| **F0.4 Bases de prueba**            | S1–S2  | P1       | `testdata/` con una base sana, una con problemas sembrados (cada problema documentado con la regla que debe detectarlo) y Pagila; scripts para levantarlas con testcontainers                                                                     | Bases reproducibles con un comando                              |
| **F0.5 Investigación con usuarios** | S1–S3  | P2       | Guion de entrevistas según las hipótesis de [product.md](product.md) §10, incluida la disposición a pagar (hipótesis 6 y 7); de 5 a 8 entrevistas                                                                                                 | Resumen de hallazgos en `docs/research/` (sin datos personales) |

**Puerta F0:**

- CI verde en Ubuntu y Windows.
- Contratos fusionados en `main`.
- Cada prueba técnica tiene su ADR.
- Las bases de prueba se levantan en local y en CI.
- Al menos 3 entrevistas hechas.

---

## H1. Conexión y exploración (S3–S5)

**Objetivo:** conectar a PostgreSQL y **ver** la base. Es la primera demo útil, y sin IA.

| Subfase                        | Semana | Resp.                       | Trabajo                                                                                                                                                                                                                              | Entregable                                                        |
| ------------------------------ | ------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| **H1.1 Conexiones y secretos** | S3     | P3 (backend), P2 (pantalla) | Paquete `connections`: alta, edición, prueba y borrado; contraseña en el llavero; validación de entradas; nivel de privacidad por conexión (por defecto, metadatos)                                                                  | Conectar y probar desde la UI; la contraseña nunca vuelve a la UI |
| **H1.2 Introspección**         | S3–S4  | P1                          | Paquete `postgres`: sesión de solo lectura con timeouts y `application_name`; leer `pg_catalog` → `Snapshot` (tablas, columnas, tipos, PK, FK, únicos, checks, índices, vistas, comentarios, privilegios). Usar tbls como referencia | Pruebas de integración con las bases de prueba                    |
| **H1.3 Persistencia local**    | S4     | P3                          | Paquete `store` (SQLite): guardar conexiones (sin secretos) e instantáneas con fecha y huella                                                                                                                                        | Reabrir la app y ver las instantáneas anteriores                  |
| **H1.4 Explorador ER**         | S3–S5  | P2                          | `features/explorer` + `shared/diagram`: tablas como nodos con columnas y PK/FK, layout con ELK, zoom, búsqueda, filtro por esquema y panel de detalle. Trabaja con instantáneas de ejemplo en JSON hasta que H1.2 esté listo         | Pagila navegable con fluidez                                      |
| **H1.5 Exportación**           | S5     | P3                          | Paquete `export`: instantánea → Mermaid y DBML; imagen del diagrama desde la UI                                                                                                                                                      | Archivos que se abren en dbdiagram.io / Mermaid Live              |

**Puerta H1:**

- Se cumplen los criterios de aceptación de H1 en [product.md](product.md) §7: con unas 100 tablas, el diagrama se ve completo y se navega con fluidez.
- Hay pruebas de integración de la introspección.
- La demo interna funciona en Windows y Linux.

---

## H2. Diagnóstico estructural y de seguridad (S6–S8)

**Objetivo:** decirle al usuario **qué está mal, con qué gravedad y cómo comprobarlo**. Es el núcleo del valor de MORPH.

| Subfase                                 | Semana | Resp. | Trabajo                                                                                                                                                                                                                                                                                        | Entregable                                                      |
| --------------------------------------- | ------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **H2.1 Motor de reglas**                | S6     | P1    | Interfaz `Rule` sobre `Snapshot` → `[]Finding`; registro de reglas; configuración (activar, desactivar, excluir objetos); severidad; consulta de verificación por hallazgo                                                                                                                     | Una regla de ejemplo de punta a punta con pruebas puras         |
| **H2.2 Estadísticas en la instantánea** | S6     | P1    | Ampliar la introspección con lo que solo se obtiene de la base viva: uso de índices, filas estimadas, bloat y autovacuum (consultas de pg-index-health y splinter)                                                                                                                             | Campos de estadísticas en `Snapshot`, documentados              |
| **H2.3 Reglas estructurales**           | S6–S7  | P1    | Adaptar de pg-index-health-sql: sin PK, FK sin índice, índices duplicados, solapados o sin uso, FK con tipos distintos, tablas sin relaciones, columnas incrementales (`telefono1`, `telefono2`), FK cíclicas, FK implícitas que faltan (por nombre y tipo), tipos inconsistentes entre tablas | Cada regla con una prueba sobre la base con problemas sembrados |
| **H2.4 Reglas de seguridad**            | S7     | P3    | Adaptar las reglas genéricas de splinter y añadir las propias: objetos accesibles a `PUBLIC`, roles con privilegios excesivos, `SECURITY DEFINER` sin `search_path`, extensiones en `public`, RLS activado sin políticas, columnas posiblemente sensibles (por nombre)                         | Ídem; se crea `THIRD_PARTY_NOTICES.md`                          |
| **H2.5 Pantalla e informe**             | S6–S8  | P2    | `features/diagnostics`: lista con filtros por severidad, categoría y tabla; detalle con evidencia, explicación y SQL de verificación (CodeMirror); resaltado en el diagrama; exportar a Markdown/HTML (`export`)                                                                               | Informe exportable                                              |
| **H2.6 Prueba con usuarios 1**          | S8     | P2    | Prueba de uso con 3 a 5 personas sobre la base con problemas sembrados: tiempo hasta el primer valor, comprensión, confianza en los hallazgos                                                                                                                                                  | Informe de la prueba y cambios priorizados en el tablero        |

**Puerta H2:**

- El 100 % de los problemas sembrados que cubren las reglas se detectan.
- Los falsos positivos se miden en la base sana.
- Ninguna regla escribe en la base (comprobado con una prueba).
- Atribuciones en `THIRD_PARTY_NOTICES.md`.
- Hecha la primera prueba con usuarios.

---

## IA base, en paralelo (S5–S9)

**Objetivo:** tener la infraestructura de IA lista y probada **antes** de H4, empezando por un uso de bajo riesgo:
explicar los hallazgos.

| Subfase                       | Semana | Resp.                   | Trabajo                                                                                                                                                                                         | Entregable                                                       |
| ----------------------------- | ------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **IA.1 Proveedores**          | S5–S6  | P3                      | Paquete `ai`: interfaz `Provider` (salida estructurada + streaming); adaptadores Anthropic, compatible con OpenAI (OpenAI, Ollama, LM Studio, OpenRouter) y Google; errores y límites de tiempo | Pruebas con un proveedor falso; prueba manual con Ollama         |
| **IA.2 Ajustes de IA**        | S6–S7  | P3 (backend y pantalla) | `features/settings`: elegir proveedor y modelo, guardar la clave en el llavero, probar la conexión, usar sin IA                                                                                 | Configurar y probar desde la UI                                  |
| **IA.3 Filtro de privacidad** | S7–S8  | P3                      | Único punto de salida hacia la IA: aplica el nivel (metadatos por defecto), elimina secretos y genera la vista previa exacta del envío                                                          | Pruebas que demuestran que no salen datos de filas en el nivel 1 |
| **IA.4 Explicar un hallazgo** | S8–S9  | P3 + P2                 | Botón "explicar y sugerir" en el detalle de un hallazgo: contexto mínimo, vista previa, respuesta en streaming                                                                                  | Funciona con un modelo local y con uno en la nube                |

**Puerta IA:**

- Los niveles de privacidad tienen pruebas.
- Las claves solo están en el llavero.
- Con la IA desactivada, la aplicación funciona igual.

---

## H3. Integridad y calidad de datos (S9–S10)

**Objetivo:** detectar problemas **en los datos**, la primera vez que MORPH lee filas, con todas las protecciones activas.

| Subfase                                      | Semana | Resp. | Trabajo                                                                                                                                                                                                                       | Entregable                                           |
| -------------------------------------------- | ------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **H3.1 Catálogo de comprobaciones**          | S9     | P1    | Paquete `quality`: huérfanos (FK declaradas e implícitas), duplicados según claves candidatas, nulos inesperados, valores fuera de rango o dominio, formatos inconsistentes (emails, fechas en texto); cada una genera su SQL | Pruebas sobre la base con problemas sembrados        |
| **H3.2 Ejecución segura**                    | S9–S10 | P1    | Coste estimado con `EXPLAIN` antes de ejecutar; muestreo (`TABLESAMPLE`) en tablas grandes; `statement_timeout`; cancelación con `context`; progreso por eventos                                                              | Una consulta lenta se cancela y no deja nada abierto |
| **H3.3 Pantalla de calidad**                 | S9–S10 | P2    | `features/quality`: elegir comprobaciones, ver el coste, confirmar, ver el progreso, cancelar y ver los resultados como hallazgos                                                                                             | Flujo completo en la UI                              |
| **H3.4 Muestras para la IA (niveles 2 y 3)** | S10    | P3    | Enmascarar columnas sensibles en las muestras; solo con el nivel elegido por el usuario y con vista previa                                                                                                                    | Pruebas del enmascaramiento                          |

**Puerta H3:**

- Todas las comprobaciones respetan el tiempo límite y se pueden cancelar.
- Una prueba confirma que la sesión es de solo lectura.
- **Recorte si va justo:** quedarse con huérfanos y duplicados.

---

## H4. Rediseño y migración con IA (S10–S14)

**Objetivo:** proponer un esquema mejor y entregar **scripts revisables** para llegar a él, sin ejecutarlos.

| Subfase                               | Semana  | Resp.   | Trabajo                                                                                                                                                                                                                                                                                        | Entregable                                               |
| ------------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **H4.1 Operaciones y modelo destino** | S10–S11 | P3 + P1 | Paquete `redesign`: catálogo de operaciones (crear/borrar índice, añadir PK/FK/único/check, cambiar tipo, renombrar, crear tabla, dividir tabla); validación contra la instantánea; aplicar operaciones → esquema destino                                                                      | Pruebas puras de validación y aplicación                 |
| **H4.2 Propuesta con IA**             | S11–S12 | P3      | Prompt con instantánea, hallazgos y objetivos del usuario (pasando por el filtro); salida JSON de operaciones; validación; un reintento devolviendo los errores; explicación de cada operación                                                                                                 | Propuestas válidas sobre la base con problemas sembrados |
| **H4.3 Generación de SQL**            | S11–S13 | P1      | Esquema destino → DDL → plan con pg-schema-diff (riesgos incluidos); pasos propios **antes** del plan para renombrados y movimiento de datos; `down` invirtiendo la comparación o con pasos propios; avisos de pérdida de datos y bloqueos. Plan B del ADR si pg-schema-diff no pasó la prueba | Scripts `up`/`down` con comentarios de riesgo            |
| **H4.4 Validación en base de prueba** | S12–S13 | P1 + P3 | Base temporal (Docker o indicada por el usuario): restaurar el esquema, aplicar `up`, comprobar, aplicar `down`, comparar con el original                                                                                                                                                      | Informe de validación por propuesta                      |
| **H4.5 Pantalla de rediseño**         | S11–S14 | P2      | `features/redesign`: objetivos del usuario, propuesta con diagrama antes/después (reutiliza `shared/diagram`), aceptar o rechazar cada operación, visor de SQL, riesgos, exportar                                                                                                              | Flujo completo en la UI                                  |
| **H4.6 Exportación e historial**      | S14     | P3      | Guardar propuestas y decisiones en `store`; exportar los scripts y un informe del cambio                                                                                                                                                                                                       | Historial consultable                                    |

**Puerta H4:**

- Los scripts aceptados se aplican sin errores en una copia ([product.md](product.md) §7).
- Ninguna operación con referencias inexistentes llega a la UI.
- MORPH no ejecuta nada sobre la base del usuario.
- **Recorte si va justo:** quitar dividir tabla y renombrar, y dejar FK, índices, PK, únicos y tipos.

---

## Cierre (S15–S16)

| Subfase                       | Semana  | Resp. | Trabajo                                                                                                                             | Entregable                                       |
| ----------------------------- | ------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| **C.1 Prueba con usuarios 2** | S15     | P2    | Flujo completo con 3 a 5 personas; cuestionario con las métricas de [product.md](product.md) §9                                     | Resultados frente a los objetivos                |
| **C.2 Estabilización**        | S15–S16 | Todos | Corregir errores de las pruebas; rendimiento con bases grandes; mensajes de error claros; accesibilidad con teclado                 | Sin errores críticos abiertos                    |
| **C.3 Distribución**          | S15–S16 | P3    | Instaladores para Windows y Linux; guía de instalación; revisión de `THIRD_PARTY_NOTICES.md` y de las licencias de las dependencias | Binarios descargables desde un release de GitHub |
| **C.4 Documentación y demo**  | S16     | Todos | Actualizar README, architecture y product con lo construido; ADR finales; guion y ensayo de la demo                                 | Entrega académica                                |

**Puerta final:**

- Las métricas del MVP están medidas, cumplidas o explicadas.
- La documentación refleja lo que existe, no lo planificado.

---

## Trabajo transversal (todo el semestre)

| Línea          | Qué incluye                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Calidad**    | Pruebas del comportamiento en cada PR; CI en Ubuntu y Windows; pruebas de integración con PostgreSQL en Ubuntu                    |
| **Seguridad**  | Revisar en cada PR que no se registren secretos, que la sesión sea de solo lectura y que no se salte el filtro de privacidad      |
| **Decisiones** | Un ADR por decisión no trivial, sobre todo por cada resultado de las pruebas técnicas                                             |
| **Usuarios**   | Entrevistas (S1–S3), prueba 1 (S8), prueba 2 (S15); ajustar el alcance en la planificación del lunes si contradicen una hipótesis |

## Después del MVP (orientativo)

Se reordenan según lo que digan los usuarios. Se numeran E1… (evolución) para no confundirlas con los roles P1–P3.
El orden propuesto va de menor a mayor riesgo y combina mejoras del plan gratuito con las funciones de pago de
[product.md](product.md) §13. **Requisito previo de cualquier fase de pago:** el acuerdo de propiedad del código y la
decisión de licencia (§13.4).

| Fase                                      | Plan                                         | Contenido                                                                                                                                          | Por qué en este orden                                                                             |
| ----------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **E1. Servidor MCP**                      | Gratuito                                     | Exponer MORPH como servidor MCP para usar la IA desde la suscripción del usuario (Claude Desktop, ChatGPT…)                                        | Bajo coste: reutiliza instantáneas, hallazgos y el filtro de privacidad                           |
| **E2. CLI, CI y auditorías**              | Pago                                         | Modo sin interfaz del núcleo Go; revisión de migraciones en PR; auditorías programadas; comparación entre instantáneas; cuentas, licencias y pagos | La función de pago más barata de construir y fácil de proteger; monta la infraestructura de cobro |
| **E3. Rendimiento con carga real**        | Gratuito o pago                              | `pg_stat_statements`, consultas lentas, sugerencias de índices basadas en uso                                                                      | Amplía H2 con evidencia de carga, que el MVP excluye                                              |
| **E4. Web multiusuario y organizaciones** | Pago                                         | Autenticación, autorización por recurso, aislamiento, secretos en el servidor; espacios compartidos, roles, SSO, registro de auditoría, políticas  | Necesita la base de seguridad de [architecture.md](architecture.md) antes de exponer bases reales |
| **E5. IA gestionada**                     | Pago                                         | Intermediario de IA, créditos, cuotas, facturación por consumo, acuerdos de datos con proveedores y clientes                                       | Necesita las cuentas y la facturación de E2/E4; es el mayor riesgo de privacidad y de margen      |
| **E6. Más motores**                       | Gratuito (MySQL) / pago (SQL Server, Oracle) | Nuevos adaptadores → mismo `Snapshot`; reglas y generador por dialecto                                                                             | Es la prueba real de que el modelo neutral funciona                                               |
| **E7. Ejecución asistida de migraciones** | Por decidir                                  | Aplicar con aprobación explícita, vista previa, respaldo comprobado e historial                                                                    | El mayor riesgo técnico; solo tras validar la confianza de los usuarios en las propuestas         |

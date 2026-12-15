# MORPH: definición del producto

> Estado: definición acordada el 14 de diciembre de 2026. Nada de lo descrito aquí está implementado todavía.
> Las necesidades de usuario son **hipótesis**: la investigación T1.1 está planificada, pero aún no tiene resultados.

## 1. Resumen

MORPH es una aplicación de escritorio (Windows/Linux, con versión web posterior) que se conecta a una base de datos PostgreSQL
y la **entiende, diagnostica y ayuda a rediseñar**. Para eso combina análisis determinista con la IA que elija el usuario.

El usuario obtiene en minutos:

1. Un **mapa navegable** del esquema: diagrama ER, tablas, relaciones e índices.
2. Un **diagnóstico priorizado** de estructura, integridad, calidad, seguridad y normalización, con evidencia para cada hallazgo.
3. Una **propuesta de rediseño** con diagrama antes/después y **scripts de migración SQL revisables**, que MORPH no ejecuta.

## 2. Problema

Muchos equipos trabajan con bases de datos que nadie diseñó con cuidado o que crecieron sin control: heredadas, de proyectos
rápidos o modificadas por muchas personas. Las consecuencias habituales son:

- **Nadie entiende el esquema completo.** Faltan claves foráneas, la documentación no existe o está desactualizada y las relaciones son implícitas.
- **Errores silenciosos en los datos:** registros huérfanos, duplicados, nulos inesperados y valores fuera de dominio.
- **Problemas de diseño:** tablas sin clave primaria, tipos inconsistentes entre columnas relacionadas, redundancia y falta de normalización.
- **Riesgos de seguridad:** permisos excesivos, roles mal configurados y datos sensibles sin protección.
- **Miedo a cambiar:** rediseñar es caro y arriesgado, y sin un plan de migración claro nadie se atreve.

Las herramientas actuales cubren partes sueltas del problema, pero ninguna lo resuelve de punta a punta:

| Tipo de herramienta                        | Qué hace bien                 | Qué le falta                                           |
| ------------------------------------------ | ----------------------------- | ------------------------------------------------------ |
| Clientes SQL (pgAdmin, DBeaver, DataGrip)  | Explorar y ejecutar consultas | Diagnóstico integral, rediseño guiado                  |
| Herramientas de diagramas (dbdiagram, etc) | Dibujar y documentar modelos  | Análisis de la base real y de sus datos                |
| Herramientas de migración (Flyway, Atlas)  | Aplicar cambios versionados   | Decidir _qué_ cambiar; el usuario escribe la migración |
| Chat de IA genérico                        | Explicar y proponer SQL       | Contexto real del esquema, verificación, privacidad    |

**Oportunidad de MORPH:** un solo flujo que va de _entender_ a _diagnosticar_ y a _proponer un cambio seguro_. Cada
hallazgo es verificable y el usuario controla qué datos salen de su equipo.

## 3. Usuarios

### Principal: desarrollador/a backend

Hereda o mantiene una base de datos que no diseñó, aunque no es especialista en bases de datos.

- **Necesita:** entender rápido el esquema, encontrar lo que causa bugs o lentitud y saber qué cambiar, en qué orden y con qué riesgo.
- **Le frustra:** leer el catálogo a mano, documentación inexistente y propuestas de IA que inventan columnas o no consideran los datos existentes.
- **Éxito para esta persona:** salir de MORPH con un diagrama que comparte con su equipo y una migración que puede revisar e integrar en su flujo.

### Secundario: DBA / ingeniero/a de bases de datos

- **Necesita:** auditorías rápidas y reproducibles, precisión, control total y que nada se ejecute sin su permiso.
- **Exige:** evidencia (la consulta que demuestra cada hallazgo), la opción de no usar IA o usar un modelo local, y una conexión de solo lectura.

### Secundario: estudiante

- **Necesita:** aprender modelado y normalización con su propia base, con explicaciones claras de _por qué_ algo es un problema.

## 4. Principios del producto

1. **Primero el análisis determinista, después la IA.** Las reglas detectan los hechos (falta una PK, hay huérfanos). La IA explica, prioriza y propone. Sin IA, MORPH sigue siendo útil.
2. **Hallazgos con evidencia.** Cada problema muestra su severidad, los objetos afectados, la consulta que lo verifica y por qué importa. Nada de afirmaciones sin respaldo.
3. **La IA propone y la persona decide.** MORPH genera migraciones pero **no las ejecuta**. Las propuestas de la IA se validan contra el esquema real antes de mostrarse.
4. **Privacidad controlada por el usuario.** Por defecto la IA solo recibe metadatos. Enviar datos requiere una decisión explícita en cada conexión.
5. **Solo lectura.** MORPH recomienda conectarse con un usuario de solo lectura y no escribe en la base analizada.
6. **Honestidad sobre los límites.** La normalización completa no se puede demostrar solo con el esquema; hacen falta dependencias funcionales que el usuario confirma. No se promete rollback universal.

## 5. Conexión con la IA

En el plan gratuito el usuario trae su propia IA: MORPH no revende modelos ni guarda claves en servidores propios. La **IA gestionada** (créditos incluidos, sin API key propia) es una función de pago posterior al MVP; ver §13.

| Modo                       | Descripción                                                                  | Nota                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Sin IA**                 | Exploración, diagrama y diagnóstico determinista                             | Siempre disponible                                                                              |
| **API key propia (BYOK)**  | OpenAI, Anthropic, Google, etc.                                              | La clave se guarda en el almacén seguro del sistema operativo, nunca en texto plano             |
| **Modelo local**           | Ollama, LM Studio u otro servidor compatible                                 | Los datos no salen del equipo; la calidad depende del modelo                                    |
| **Inicio de sesión OAuth** | Solo con proveedores que lo permitan oficialmente a aplicaciones de terceros | Verificar cada proveedor antes de prometerlo. Las suscripciones de consumo no suelen permitirlo |

## 6. Niveles de privacidad (por conexión)

| Nivel                          | Qué recibe la IA                                                                      | Uso típico                                |
| ------------------------------ | ------------------------------------------------------------------------------------- | ----------------------------------------- |
| **1. Metadatos** (por defecto) | Esquema, tipos, restricciones, índices y estadísticas agregadas (conteos, % de nulos) | Bases de producción o con datos sensibles |
| **2. Muestras enmascaradas**   | Lo anterior más filas de muestra con columnas sensibles enmascaradas                  | Mejorar el diagnóstico de calidad         |
| **3. Datos completos**         | Muestras sin enmascarar                                                               | Bases de prueba o de aprendizaje          |

Antes de cada envío, el usuario puede ver exactamente qué se mandará a la IA. Las credenciales de la base nunca se envían.

## 7. Alcance del MVP

**Restricciones:** un semestre y un equipo de 2 a 4 personas; solo PostgreSQL; escritorio primero (la web queda para una fase posterior).

El MVP se entrega en **cuatro hitos acumulativos**. Cada uno funciona como demo por sí solo, así que si el tiempo se acaba
lo construido sigue teniendo valor.

### H1. Conexión y exploración

- Gestionar conexiones PostgreSQL (credenciales en el almacén seguro del sistema operativo) y probarlas.
- Leer el catálogo y construir un **modelo de esquema** independiente del motor: tablas, columnas, tipos, PK, FK, índices, vistas y restricciones.
- Generar un **diagrama ER interactivo** (zoom, búsqueda, filtro por esquema) y exportarlo en imagen o Mermaid/DBML.
- _Aceptación:_ con una base de unas 100 tablas, se ve el diagrama completo y se navega con fluidez.

### H2. Diagnóstico estructural (sin IA)

- Reglas para detectar: tablas sin PK, FK implícitas que faltan (por nombre y tipo), tipos inconsistentes entre columnas relacionadas, FK sin índice, índices duplicados o redundantes, convenciones de nombres y señales de desnormalización (columnas repetidas tipo `telefono1`, `telefono2` o listas en texto).
- Seguridad: roles con privilegios excesivos, objetos accesibles a `PUBLIC` y columnas posiblemente sensibles sin protección.
- Informe con severidad, evidencia y consulta de verificación; exportable a Markdown o HTML.
- _Aceptación:_ sobre una base de prueba con problemas sembrados, se detectan todos los problemas cubiertos por las reglas.

### H3. Integridad y calidad de datos

- Consultas de solo lectura con límite de tiempo y muestreo: huérfanos, duplicados, nulos inesperados, valores fuera de rango o de dominio y formatos inconsistentes.
- Sin consultas costosas sobre producción: cada análisis muestra su coste estimado antes de ejecutarse y se puede cancelar.
- _Aceptación:_ los análisis respetan el límite de tiempo y nunca escriben en la base.

### H4. Rediseño y migración con IA

- La IA recibe el modelo de esquema y los hallazgos (según el nivel de privacidad) y propone un rediseño: normalización, nuevas relaciones, tipos y restricciones.
- La propuesta se valida contra el esquema real antes de mostrarse: los objetos existen y el SQL tiene sintaxis válida.
- **Diagrama antes/después** y lista de cambios, que el usuario acepta o rechaza uno por uno.
- Genera **scripts SQL `up` y `down`** con avisos de riesgo (pérdida de datos, bloqueos, transformaciones necesarias). MORPH no los ejecuta.
- _Aceptación:_ los scripts generados se aplican sin errores en una copia de la base de prueba.

## 8. Fuera de alcance del MVP

- Motores distintos de PostgreSQL (MySQL y SQLite son candidatos para después).
- Ejecutar migraciones contra la base del usuario.
- Versión web multiusuario: requiere autenticación, autorización, aislamiento y custodia de secretos.
- Optimización de rendimiento basada en carga real (análisis de consultas lentas, `pg_stat_statements`).
- Exportar a Flyway, Liquibase u otras herramientas: solo SQL plano.
- Edición colaborativa y cuentas de usuario de MORPH.
- Cualquier función de pago (§13): CI y auditorías, IA gestionada, funciones avanzadas y de organización.

## 9. Métricas de éxito

| Métrica                                   | Objetivo MVP                                                                                                |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tiempo hasta el primer valor              | Menos de 5 minutos desde que se instala hasta ver el diagrama y el diagnóstico                              |
| Precisión del diagnóstico                 | 100 % de los problemas sembrados detectados; menos del 10 % de falsos positivos en las pruebas con usuarios |
| Validez de las migraciones                | 100 % de los scripts aceptados se aplican sin error en una copia                                            |
| Utilidad percibida (pruebas con usuarios) | 4 de 5 o más en "entendí mejor mi base" y "confiaría en la propuesta"                                       |
| Seguridad                                 | 0 escrituras en la base analizada y 0 credenciales enviadas a la IA                                         |

## 10. Hipótesis a validar

Hay que validarlas con las entrevistas y encuestas de T1.1 **antes de cerrar H3 y H4**:

1. Los desarrolladores backend dedican un tiempo significativo a entender bases de datos heredadas, y un diagrama más un diagnóstico automático lo reduce.
2. Confían más en un hallazgo cuando ven la consulta que lo demuestra.
3. Usar su propia IA (o un modelo local) elimina la barrera de privacidad que hoy les impide pedir ayuda a la IA con su base.
4. Prefieren recibir una migración revisable a que la herramienta ejecute los cambios.
5. Para los estudiantes, las explicaciones de normalización sobre su propia base sirven más que los ejemplos genéricos.
6. Hay usuarios dispuestos a pagar, o empresas dispuestas a pagar por sus equipos, por las funciones de §13: integración con CI, auditorías, funciones de organización o IA gestionada.
7. La versión gratuita es suficiente para que un desarrollador la adopte sin hablar con nadie, y desde ahí llega a su equipo.

**Plan mínimo de validación:** de 5 a 8 entrevistas, con al menos 3 desarrolladores backend, 2 DBA y 2 estudiantes. Después,
pruebas de uso con el prototipo de H1/H2 sobre una base de ejemplo con problemas sembrados.

## 11. Riesgos y mitigaciones

| Riesgo                                    | Mitigación                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| La IA inventa columnas o relaciones       | Validar la propuesta contra el modelo de esquema y rechazar las referencias inexistentes   |
| Migraciones destructivas                  | No ejecutarlas; avisos de riesgo; `down` incluido; prueba recomendada en una copia         |
| Consultas de calidad lentas en producción | Solo lectura, `statement_timeout`, muestreo, coste estimado visible, cancelación           |
| Fuga de datos sensibles                   | Metadatos por defecto, enmascaramiento, vista previa de lo enviado, opción de modelo local |
| Alcance excesivo para un semestre         | Hitos acumulativos; H1 y H2 tienen prioridad y H4 puede reducirse                          |
| OAuth no disponible en los proveedores    | BYOK y modelo local como vías principales; OAuth solo donde esté soportado oficialmente    |

## 12. Decisiones pendientes

- Biblioteca de diagramas ER en React y formato de exportación prioritario (Mermaid o DBML).
- Proveedores de IA concretos para el MVP y qué proveedores admiten OAuth oficialmente.
- Persistencia local (historial de análisis, proyectos) y su formato.
- **Licencia del núcleo:** abierto (AGPL o Apache-2.0) o cerrado. Se decide antes de publicar nada; mientras tanto el repositorio sigue privado. Ver §13.4.
- **Propiedad del código** entre los integrantes y normas de la universidad sobre proyectos académicos. Ver §13.4.
- **Precios y límites** de cada plan, tras validar las hipótesis 6 y 7.

## 13. Modelo de negocio: freemium

> Decisión del propietario (14 de diciembre de 2026): freemium. El reparto entre planes es una propuesta que se valida
> con las entrevistas. **El MVP del semestre es el plan gratuito**; ninguna función de pago entra en el semestre.

### 13.1 Principio

**El plan gratuito resuelve el problema de una persona, y los planes de pago resuelven el de un equipo o una empresa.**
El diagnóstico es lo que atrae al desarrollador, así que tiene que ser gratuito y bueno. Se cobra por lo que aporta
valor a escala, cuesta dinero operar o depende de un servidor. Lo que depende de un servidor es, además, difícil de
piratear, cosa que no ocurre con una aplicación de escritorio que funciona sin conexión.

### 13.2 Reparto propuesto

| Plan gratuito (individual, escritorio)                                                                | Planes de pago                                                                                                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todo el MVP: exploración, diagrama ER, diagnóstico, calidad de datos, rediseño y scripts de migración | **CI y auditorías:** herramienta de línea de comandos que revisa las migraciones de un PR y lo bloquea si son peligrosas o empeoran el diagnóstico; auditorías programadas con alertas; historial y comparación entre instantáneas y entornos         |
| IA propia: API key, modelo local o, más adelante, servidor MCP                                        | **IA gestionada:** créditos de IA incluidos para usar MORPH sin API key propia                                                                                                                                                                        |
| Exportar diagramas, informes y SQL                                                                    | **Funciones avanzadas:** motores empresariales (SQL Server, Oracle), informes de seguridad y cumplimiento, reglas propias y catálogos de reglas por sector                                                                                            |
| Gratis para estudiantes y docentes                                                                    | **Funciones para organizaciones:** espacios compartidos (conexiones, informes, propuestas), roles y permisos, inicio de sesión corporativo (SSO), registro de auditoría, políticas centralizadas (p. ej. prohibir el nivel 3 de privacidad) y soporte |

### 13.3 Qué implica cada función de pago

| Función             | Requisitos nuevos                                                                                                                                         | Riesgo principal                                                                                                                                                                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CI y auditorías     | Modo sin interfaz (CLI) del mismo núcleo Go; licencias verificables                                                                                       | Bajo: reutiliza el núcleo. Es la candidata a primera función de pago                                                                                                                                                                                                               |
| Organizaciones      | Versión web multiusuario: autenticación, autorización por recurso, aislamiento y custodia de secretos en el servidor ([architecture.md](architecture.md)) | Medio-alto: es la primera vez que MORPH guarda datos de clientes                                                                                                                                                                                                                   |
| IA gestionada       | Servidor intermediario de IA, cuentas de empresa con los proveedores, facturación por consumo, cuotas                                                     | Alto: **los metadatos pasan por nuestros servidores**. Exige política de privacidad, acuerdos de tratamiento de datos, retención mínima y revisar los términos de cada proveedor. El filtro de privacidad sigue aplicándose. Hay que controlar el margen frente al coste por token |
| Funciones avanzadas | Nuevos adaptadores y reglas                                                                                                                               | Medio: los motores empresariales son difíciles de probar sin licencias                                                                                                                                                                                                             |

**Infraestructura común de pago:** cuentas de usuario, gestión de licencias y suscripciones, y un proveedor de pagos.
Conviene que sea uno que actúe como _merchant of record_ (vendedor legal), para que gestione los impuestos de cada país.

### 13.4 Decisiones que no pueden esperar

1. **Acuerdo de propiedad del código.** Antes de seguir acumulando commits, los integrantes deben acordar por escrito quién es dueño del código y en qué proporción. Sin esto no se puede cobrar ni cambiar la licencia. Hay que comprobar también si la universidad reclama derechos sobre el proyecto.
2. **Acuerdo de contribución (CLA)** si entra código de personas externas, para conservar la posibilidad de cambiar de licencia.
3. **Licencia del núcleo:** se decide antes de publicar nada. Las opciones son núcleo AGPL (confianza y protección frente a clones como servicio), núcleo Apache-2.0 (máxima adopción) o todo cerrado. Las dependencias elegidas permiten cualquiera de las tres ([stack.md](stack.md) §6).
4. **Validación:** las entrevistas de la fase 0 incluyen la disposición a pagar, quién paga (la persona o la empresa) y por qué funciones (hipótesis 6 y 7).

### 13.5 Impacto en la arquitectura actual

No se construye nada de pago durante el semestre. Solo se mantienen los límites de módulos de [plan.md](plan.md):

- el núcleo de análisis (`schema`, `postgres`, `diagnostics`, `quality`, `redesign`) no depende de Wails ni de la UI, para que mañana funcione también como CLI y en el servidor;
- el acceso a la IA pasa por la interfaz `Provider`, a la que la IA gestionada se añadirá como un proveedor más;
- las funciones de pago se añadirán como módulos nuevos, sin mezclarlas con el núcleo, para que cualquier decisión de licencia siga siendo posible.

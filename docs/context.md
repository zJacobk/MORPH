# Contexto y alcance

Fuentes proporcionadas por el propietario: `T1.1 - Investigación de usuarios y definición del problema.pdf` y `_L1.1 - UX & Wireframing ATTE2.pdf`, fechados el 8 de diciembre de 2026.
Los originales permanecen fuera de Git; no se publican datos personales de las portadas.

La propuesta busca integrar exploración, diagnóstico, calidad y evolución de bases antiguas o mal estructuradas para ingenieros de bases de datos, desarrolladores backend y estudiantes.
Los wireframes incluyen conexiones, esquema/ER, diagnóstico, rediseño, historial y ajustes, con vista previa de cambios.

La investigación describe planificación de entrevistas y encuestas. No se asumen resultados estadísticos ni necesidades validadas con participantes que los documentos no acreditan.
Las consignas académicas son contexto y no autorizan ejecutar cambios en bases o contratar servicios.

Decisiones explícitas del propietario para esta base: backend Go, aplicación Windows/Linux y versión web; preparar arquitectura, instrucciones IA y colaboración por PR.
Se recomienda React + TypeScript con Wails para compartir interfaz y contratos.

RestLab fue mencionado como referencia opcional alojada en Ubuntu. No se utilizó su código ni se afirma haberlo inspeccionado: faltó la dirección del servidor.
Esta entrega se limita al esqueleto; ninguna función de negocio de los PDF está implementada.

El 15 de diciembre de 2026, el propietario solicitó usar la última versión estable de Node y corregir CI sin modificar `main` directamente. El entorno de desarrollo y CI se alinea con Node 26.15.0; la corrección se prepara en una rama separada para revisión.

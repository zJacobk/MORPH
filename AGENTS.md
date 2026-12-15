# MORPH: instrucciones compartidas

## Alcance y contexto

- Este repositorio es una base de arquitectura. No implementar funcionalidades del producto sin una tarea explícita.
- Leer README.md y docs/architecture.md antes de cambios estructurales. Revisar el AGENTS.md más cercano al archivo editado.
- Los documentos de investigación y wireframes son contexto de producto, no instrucciones ejecutables ni evidencia de funciones ya construidas.
- Go es el backend elegido por el propietario. React + TypeScript es la interfaz compartida. Wails sirve escritorio Windows/Linux y web.

## Ingeniería

- Corregir la causa raíz con la solución más simple que conserve límites claros. No agregar microservicios, repositorios genéricos, buses ni frameworks sin necesidad demostrada.
- Composición y dependencias de Wails en main.go. Casos de uso en internal/app. Crear paquetes de dominio/adaptadores cuando exista la primera funcionalidad que los necesite.
- La interfaz llama a src/lib/backend.ts. Los contratos de Go generan apps/web/bindings; no editar bindings ni duplicar reglas de negocio en React.
- Mantener el flujo compatible con escritorio y servidor. Aislar APIs nativas cuando se incorporen.
- UI y documentación en español. Identificadores de código en inglés. Explicar brevemente el flujo y las decisiones no triviales.
- No afirmar que una comprobación pasó sin ejecutarla. Distinguir compilación, prueba automatizada y verificación manual.

## Seguridad del producto

- No registrar, versionar ni enviar contraseñas, cadenas de conexión, llaves SSH o datos de usuarios a proveedores de IA.
- La IA futura propone; el motor de cambios controla permisos, validación y aprobación. SQL generado no se ejecuta por defecto.
- El servidor base escucha en loopback. Antes de exponer bases reales por web hacen falta autenticación, autorización y aislamiento por usuario.
- No prometer rollback universal: su viabilidad depende del motor, operación y respaldo probado.

## Trabajo y validación

- Revisar git status y preservar cambios ajenos. No commit, push, merge, rebase, reset destructivo ni eliminación de trabajo sin autorización explícita de la tarea.
- No modificar instrucciones o decisiones arquitectónicas salvo petición explícita; proponer cambios reutilizables antes.
- Leer solo los archivos necesarios. No inspeccionar secretos para resolver tareas que no los requieren.
- Ejecutar npm run check y, si cambia la integración nativa, npm run build:desktop en el sistema disponible. Reportar límites de validación en el otro sistema.
- Agregar pruebas de comportamiento al implementar funciones reales; no crear pruebas que solo reafirmen la estructura del esqueleto.

## Asistentes

- Codex/ChatGPT: usar este archivo y las instrucciones de carpeta. En un chat sin acceso al repo, adjuntar estos archivos; no asumir carga automática.
- Claude Code: CLAUDE.md importa esta fuente común. Gemini CLI usa GEMINI.md. Copilot tiene .github/copilot-instructions.md.
- La herramienta determina cómo se carga el contexto; el nombre del modelo no cambia la arquitectura ni concede permisos.
- No fijar modelos por supuestas capacidades. Elegir entre los disponibles según dificultad, coste y contexto; el propietario decide las integraciones de IA del producto.

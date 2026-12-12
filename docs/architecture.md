# Arquitectura

## Decisión

**Monolito modular en Go con una interfaz React + TypeScript y Wails 3.1.0.**
Una base de código produce la aplicación Windows/Linux y el servidor para navegador. No se implementan módulos de negocio en esta entrega.

```mermaid
flowchart LR
  UI[React + TypeScript] --> B[Bindings generados de Go]
  B --> D[Runtime Wails de escritorio]
  B --> W[Runtime Wails por HTTP y WebSocket]
  D --> A[Servicios de aplicación Go]
  W --> A
  A --> N[Dominio y adaptadores al implementar funciones]
```

El runtime selecciona el transporte. React usa los mismos métodos generados en ambos destinos; no necesita una segunda API escrita a mano.
El modo web compila con `server,production`; el escritorio con `production`. Wails utiliza WebView2 en Windows y WebKitGTK en Linux.

## Límites

| Ubicación           | Responsabilidad                             | Dependencias permitidas                        |
| ------------------- | ------------------------------------------- | ---------------------------------------------- |
| `main.go`           | Componer servicios, ventana y servidor      | Wails y servicios de aplicación                |
| `internal/app`      | Casos de uso y límite de entrada compartido | Dominio e interfaces de integración necesarias |
| `apps/web/src/app`  | Composición de React                        | UI y cliente del backend                       |
| `apps/web/src/lib`  | Acceso al backend                           | Bindings generados                             |
| `apps/web/bindings` | Contrato Go → TypeScript generado           | Runtime Wails; no edición manual               |

Al desarrollar una función, crear su paquete Go y su carpeta `src/features/<feature>` en React. No crear todas las carpetas futuras vacías.
Extraer reglas puras del servicio cuando aparezcan; usar interfaces pequeñas en el punto donde una integración concreta las requiera.
El dominio no importa Wails ni componentes de UI.

## Crecimiento previsto

Las áreas del contexto son conexiones, exploración de esquemas, diagnóstico, calidad, rediseño, cambios/historial, asistencia y ajustes.
Se incorporan por entregas pequeñas. PostgreSQL es el primer motor propuesto para validar la integración; el soporte multimotor no se presume implementado.

Los conectores leerán catálogos y producirán un modelo de esquema independiente del motor.
El análisis determinista y las sugerencias de IA consumirán ese modelo. Las propuestas de cambio serán datos revisables; ejecutarlas requerirá un caso de uso separado con permisos y controles explícitos.
No se puede inferir normalización completa ni rendimiento real solo por nombres de tablas: se requieren dependencias funcionales, restricciones y evidencia de consultas/carga.

No se elige todavía base de datos interna, ORM, cola de trabajos ni proveedor de IA. Se decidirán al conocer los requisitos de persistencia, duración de trabajos y despliegue.

## Escritorio y web

- **Escritorio:** Go corre junto a la UI y accede a recursos del equipo del usuario mediante adaptadores futuros.
- **Web:** Go corre en el servidor; `localhost` se refiere al servidor. Acceder a una base local del visitante requeriría red privada, túnel o un conector local explícito.
- **Estado actual:** una pantalla de arranque y `Service.Status()`. Sin conexiones, IA, autenticación, usuarios ni operaciones SQL.
- Antes de abrir el servidor a Internet con datos reales: identidad, autorización por recurso, aislamiento de conexiones, custodia de secretos y límites de ejecución.

## Alternativas

- **Electron + Go:** viable, pero agrega un runtime Chromium/Node y un puente propio sin necesidad actual.
- **Tauri + Go:** viable, pero incorpora Rust y la gestión de un proceso Go adicional.
- **UI nativa de Go:** reduce frontend web, pero dificulta reutilizar la misma interfaz en navegador.
- **Frontend y REST manual:** útil si aparecen clientes externos; hoy duplica un contrato que Wails ya genera.

Revisar Wails si el WebView no cubre requisitos del producto, si se requieren clientes públicos independientes o si cambian las plataformas objetivo.
No agregar microservicios hasta identificar una necesidad medida de aislamiento o escalado.

## Referencias verificadas

- [Modo servidor de Wails](https://wails.io/guides/server-build/)
- [Instalación y dependencias](https://wails.io/quick-start/installation/)
- [Bindings y servicios](https://wails.io/quick-start/first-app/)

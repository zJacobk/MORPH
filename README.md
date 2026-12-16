# MORPH

Base de arquitectura para una herramienta de análisis y evolución de bases de datos.
Una interfaz React y un backend Go compartidos entre **Windows, Linux y web**.

Este repositorio contiene únicamente el esqueleto ejecutable y las reglas de colaboración.
Conexiones, diagnóstico, IA, migraciones y autenticación **todavía no están implementados**.

## Arquitectura

- **Go:** servicios de aplicación, futura lógica de negocio e integraciones.
- **React + TypeScript + Vite:** interfaz compartida.
- **Wails 3.1.0:** aplicación de escritorio y compilación como servidor web.
- **Bindings TypeScript generados desde Go:** un contrato compartido, sin mantener DTO duplicados.

```text
main.go                  Composición de Wails: escritorio o servidor
internal/app/            Servicios Go expuestos a la interfaz
apps/web/src/app/        Composición y estilos de React
apps/web/src/lib/        Acceso al backend compartido
apps/web/bindings/       Cliente generado; no editar a mano
scripts/                Comandos de construcción portables
docs/                   Arquitectura, contexto y guía del equipo
.github/                CI, plantillas y revisión de código
```

El backend expone únicamente `Status()` para comprobar la comunicación. No hay lógica de producto.
Consulta [la definición del producto](docs/product.md) para el problema, los usuarios y el alcance del MVP; [el stack](docs/stack.md) para las tecnologías y su comparativa; [el plan](docs/plan.md) para los módulos, el orden de trabajo y la organización del equipo; [las fases](docs/phases.md) para las fases y subfases de desarrollo; [los diagramas](docs/diagrams/) (draw.io) para una vista rápida del sistema; y [la arquitectura](docs/architecture.md) para incorporar funcionalidades.

## Empezar

Instala [Go 1.27.5](https://go.dev/dl/), Node.js 24.20.0 y npm 11.x. Todos deben estar en `PATH`.

```bash
git clone https://github.com/zJacobk/MORPH.git
cd MORPH
npm ci
npm run dev
```

Abre <http://127.0.0.1:8080>. La primera ejecución descarga las dependencias Go y genera los bindings.

Para escritorio, instala también las dependencias nativas indicadas en [desarrollo](docs/development.md):

```bash
npm run desktop
```

## Comandos

| Comando                 | Resultado                                                          |
| ----------------------- | ------------------------------------------------------------------ |
| `npm run dev`           | Construye e inicia la versión web local                            |
| `npm run dev:ui`        | Vite con recarga de interfaz; requiere el servidor de Go encendido |
| `npm run desktop`       | Construye e inicia la aplicación nativa                            |
| `npm run build`         | Genera `bin/morph-server` o `.exe`                                 |
| `npm run build:desktop` | Genera `bin/morph-desktop` o `.exe` para el sistema actual         |
| `npm run bindings`      | Regenera el cliente TypeScript desde Go                            |
| `npm run check`         | Formato, lint, tipos, Go vet, Go test y compilación web            |
| `npm run format`        | Formatea el código                                                 |

Los builds nativos se hacen en cada sistema; CI compila Windows y Linux. Los binarios iniciales no incluyen instalador ni firma.

## Trabajar en equipo

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Cada cambio se desarrolla en una rama corta y entra por pull request hacia `main`.
Las plantillas y CI ya están versionadas. Para acceder a este repositorio privado, cada compañero necesita una invitación del propietario.

Las instrucciones compartidas para IA están en [AGENTS.md](AGENTS.md), con entradas para Claude, Gemini y Copilot.
No hay claves, servicios de IA ni suscripciones configuradas.

# Desarrollo

## Requisitos

- Go 1.27.5, Node.js 26.15.0, npm 11.x y Git.

Node 26.15.0 es la última versión estable verificada el 15 de diciembre de 2026 en [las descargas oficiales](https://nodejs.org/en/download); Node 27 aún está en alfa. `.nvmrc`, `.node-version` y CI usan la misma versión, con npm 11.21.3 incluido en esa distribución.

- Windows: WebView2 Runtime para ejecutar escritorio. La web no necesita WebView2.
- Linux: GCC, pkg-config, GTK4 y WebKitGTK 6.0 para escritorio. En Ubuntu 24.04:

```bash
sudo apt-get update
sudo apt-get install -y build-essential pkg-config libgtk-4-dev libwebkitgtk-6.0-dev
```

El servidor compilado no necesita dependencias gráficas. La generación de bindings compila el CLI de Wails, que en Linux sí requiere las bibliotecas anteriores; instalarlas antes de `npm run dev` o `npm run check`.
Las versiones Linux con bibliotecas WebKit anteriores requieren una decisión de compatibilidad; no se promete soporte para todas las distribuciones.

## Primera ejecución

```bash
npm ci
npm run dev
```

El comando genera bindings, construye React y arranca Go en `127.0.0.1:8080`. No recarga automáticamente cambios Go.
Para editar solo la UI con recarga, mantener el servidor corriendo y ejecutar `npm run dev:ui` en otra terminal; abrir `127.0.0.1:5173`.
Vite reenvía `/wails` al servidor local, incluyendo WebSocket. Tras cambiar métodos Go, reiniciar Go y regenerar bindings con `npm run build`.

## Construcción

```bash
npm run build
npm run build:desktop
```

Los binarios quedan en `bin/`, excluidos de Git. El frontend queda embebido en Go, por lo que no hace falta distribuir `node_modules`.
El build nativo usa las bibliotecas del sistema de destino. CI compila en Windows y Ubuntu 24.04; compilar no equivale a probar interacción nativa en cada distribución.
Instaladores, firma, actualizaciones y publicación son tareas posteriores.

## Calidad

```bash
npm run check
```

Comprueba formato, ESLint, TypeScript, Go vet, Go test y build web. Esta base no contiene pruebas de negocio: se añadirán junto con las funciones reales.
Los bindings se versionan para revisar cambios de contrato; CI los regenera y ejecuta `npm run check:generated`, que detecta archivos modificados, eliminados y nuevos sin seguimiento. Después de cambiar el nombre del módulo Go, incluir tanto las eliminaciones de rutas anteriores como los archivos regenerados; no editar los bindings manualmente.
Al actualizar Wails, alinear la versión Go de Wails, el generador en package.json y `@wailsio/runtime` en apps/web/package.json.

Si el puerto está ocupado, detener la otra instancia o ajustar la configuración explícitamente; no terminar procesos ajenos.
Nunca copiar llaves SSH, archivos .env reales, datos de clientes ni bases productivas al repositorio.

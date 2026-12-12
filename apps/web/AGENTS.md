# Interfaz compartida

- Aplicar ../../AGENTS.md. src/app compone la UI; src/lib/backend.ts centraliza acceso a Go.
- Crear src/features/<feature> cuando se implemente la primera función de esa área. Mantener componentes, estado y estilos cerca de su función.
- Usar bindings generados, no window.go, métodos inventados ni DTO copiados manualmente.
- Conservar compatibilidad con navegador y WebView. No asumir diálogos nativos, rutas de disco o acceso directo a bases de datos.
- Estado local de React primero. Agregar router, caché o estado global solo con una necesidad concreta.
- Formularios accesibles, navegación por teclado y estados de carga/error al agregar funciones. No presentar demos como funciones completas.
- No editar bindings/. Después de cambiar Go, regenerar desde la raíz.

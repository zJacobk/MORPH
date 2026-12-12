# Backend Go

- Aplicar ../AGENTS.md. El backend pertenece a Go; no introducir otro servidor por funcionalidad.
- internal/app contiene los servicios y casos de uso expuestos. Wails y sus opciones se componen en main.go.
- Cuando exista lógica de dominio, mantenerla independiente de Wails, HTTP, SQL y proveedores de IA.
- Adaptadores concretos para bases de datos, IA o almacenamiento se agregan al existir la necesidad; definir interfaces pequeñas en el consumidor, no por anticipación.
- Validar entradas en el servidor incluso cuando provengan de bindings tipados. Propagar errores seguros sin secretos.
- Al cambiar métodos o structs expuestos, ejecutar npm run bindings, revisar el diff generado y compilar ambos destinos.
- Mantener gofmt, go vet y pruebas del comportamiento agregado. No crear capas vacías.

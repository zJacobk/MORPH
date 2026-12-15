# Contribuir a MORPH

## Acceso inicial

El repositorio es privado. El propietario debe invitar a cada compañero desde **Settings → Collaborators** y el compañero debe aceptar.
No se agregan personas por nombre supuesto. Cada integrante usa su propia cuenta y credenciales.

## Flujo diario

```bash
git switch main
git pull --ff-only origin main
git switch -c feat/nombre-corto
npm ci
# Realizar el cambio solicitado
npm run check
git add <archivos-del-cambio>
git commit -m "feat: describe el cambio"
git push -u origin feat/nombre-corto
```

Abrir un pull request hacia `main`, completar la plantilla y pedir revisión a un compañero.
Prefijos sugeridos: `feat/`, `fix/`, `docs/`, `chore/`. No se necesita una rama `develop` permanente.
Mantener PR pequeños, con un objetivo y evidencia de validación. Para cambios nativos, comprobar build de escritorio y describir el sistema probado.

Resolver comentarios y esperar CI. Después de aprobación, el mantenedor integra con **Squash and merge**.
Sincronizar main antes de empezar la siguiente tarea. Si hay conflictos, resolverlos en la rama; no usar force push sobre main.

## Acuerdos

- Una persona implementa; otra revisa. El propietario también debe solicitar revisión de sus cambios cuando sea posible.
- No introducir funciones fuera del issue. Crear un issue antes de cambios grandes.
- No subir secretos, PDFs con datos personales, binarios, node_modules o bases reales.
- Los cambios al contrato Go incluyen bindings regenerados.
- Al crear una función, agregar pruebas de comportamiento; no llenar la base con pruebas artificiales.
- La ayuda de IA no sustituye entender y revisar el cambio.

## Configuración de GitHub

CODEOWNERS solicita revisión de @zJacobk; se pueden agregar compañeros cuando sus usuarios estén confirmados.
La configuración recomendada de main exige PR, una aprobación, conversaciones resueltas y CI verde, y bloquea force push/eliminación.
Las protecciones se configuran en GitHub, no se activan por existir este archivo; en repositorios privados su disponibilidad depende del plan.

# Uso de asistentes de IA

La fuente de reglas es AGENTS.md. Las diferencias son del cliente que carga las instrucciones, no del modelo que genera código.

| Herramienta                | Entrada versionada                                     |
| -------------------------- | ------------------------------------------------------ |
| Codex                      | AGENTS.md y archivos de carpeta                        |
| ChatGPT sin acceso al repo | Adjuntar AGENTS.md, arquitectura y archivos relevantes |
| Claude Code                | CLAUDE.md importa AGENTS.md                            |
| Gemini CLI                 | GEMINI.md importa AGENTS.md                            |
| GitHub Copilot             | .github/copilot-instructions.md                        |

Verificar la carga de contexto en el cliente usado. No dar por hecho que una conversación web lee archivos del repositorio.
No se instalan agentes autónomos ni se configuran cuentas, modelos pagados o proveedores del producto.

## Prompt de trabajo reutilizable

```text
Trabaja en MORPH. Lee AGENTS.md, las instrucciones de la carpeta afectada y docs/architecture.md.
Objetivo concreto: <describir una sola tarea y sus criterios de aceptación>.
Conserva Go + React/TypeScript + Wails con compatibilidad Windows, Linux y servidor web.
Implementa solo el alcance pedido, con la solución más simple y sin capas vacías.
No edites bindings a mano: regenera el contrato desde Go.
No accedas a secretos ni bases reales. No ejecutes SQL generado ni publiques cambios sin autorización.
Valida con los comandos adecuados. Explica el flujo, resultados y límites de las comprobaciones.
```

Referencias: [Claude Code](https://code.claude.com/docs/en/memory), [Gemini CLI](https://geminicli.com/docs/cli/gemini-md/), [Copilot](https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions).

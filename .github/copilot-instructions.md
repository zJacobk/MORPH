# MORPH

Read AGENTS.md at the repository root and the applicable folder AGENTS.md before editing.
This is an architecture foundation: Go backend, React/TypeScript frontend, Wails desktop and server builds.
Do not implement product features unless requested. Do not edit generated apps/web/bindings.
Use npm run check; native changes also require npm run build:desktop on the available platform.
Keep secrets outside Git and explain unverified checks. Review PRs for domain logic duplicated in React and desktop-only assumptions that break web.

import { spawnSync } from 'node:child_process';

// Include untracked files: regenerating a renamed Go module creates new paths.
const result = spawnSync(
  'git',
  [
    'status',
    '--porcelain',
    '--untracked-files=all',
    '--',
    'apps/web/bindings',
    'go.mod',
    'go.sum',
  ],
  { encoding: 'utf8' },
);
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}
if (result.stdout.trim()) {
  console.error(
    'El contrato generado difiere de Git. Ejecuta npm run bindings e incluye todos los cambios en el PR.\n' +
      result.stdout,
  );
  process.exit(1);
}

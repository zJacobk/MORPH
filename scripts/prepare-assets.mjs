import { mkdir, access, writeFile } from 'node:fs/promises';

// Go embed needs a file before the first frontend build or binding generation.
await mkdir('apps/web/dist', { recursive: true });
try {
  await access('apps/web/dist/index.html');
} catch {
  await writeFile(
    'apps/web/dist/index.html',
    '<!doctype html><title>Run npm run build</title>',
  );
}

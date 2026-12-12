import { spawnSync } from 'node:child_process';

const result = spawnSync('gofmt', ['-l', 'main.go', 'internal'], {
  encoding: 'utf8',
});
if (result.error) throw result.error;
if (result.status !== 0 || result.stdout.trim()) {
  process.stderr.write(result.stderr || result.stdout);
  process.exit(1);
}

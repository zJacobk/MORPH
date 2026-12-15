import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const desktop = process.argv[2] === 'desktop';
const extension = process.platform === 'win32' ? '.exe' : '';
mkdirSync('bin', { recursive: true });
const args = ['build', '-tags', desktop ? 'production' : 'server,production'];
if (desktop && process.platform === 'win32')
  args.push('-ldflags=-H=windowsgui');
args.push('-o', `bin/morph-${desktop ? 'desktop' : 'server'}${extension}`, '.');
const result = spawnSync('go', args, { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);

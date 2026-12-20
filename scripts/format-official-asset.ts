import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const input = process.argv[2];
const output = process.argv[3];
if (!input || !output) throw new Error('input と output を指定してください');
const source = await readFile(input, 'utf8');
const formatted = execFileSync(process.execPath, ['fmt', '--stdin-filepath', input], {
  encoding: 'utf8',
  input: source,
  stdio: ['pipe', 'pipe', 'pipe'],
});
await writeFile(output, formatted, 'utf8');
console.log(`${input} => ${output}`);

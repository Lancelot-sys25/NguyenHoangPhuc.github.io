import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
const local = fileURLToPath(new URL('../../.tools/hugo.exe', import.meta.url));
const command = process.platform === 'win32' && existsSync(local) ? local : 'hugo';
const child = spawn(command, process.argv.slice(2), { stdio: 'inherit', windowsHide: true });
child.on('error', error => { console.error('Không chạy được Hugo:', error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });

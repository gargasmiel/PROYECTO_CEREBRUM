const path = require('path');
const { spawn } = require('child_process');

const rootDir = __dirname;
const procesos = [];

function lanzar(etiqueta, colorAnsi, scriptRel, cwdRel) {
  const proc = spawn(process.execPath, [scriptRel], {
    cwd: path.join(rootDir, cwdRel),
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const prefijo = `${colorAnsi}[${etiqueta}]\x1b[0m`;
  proc.stdout.on('data', (chunk) => {
    for (const linea of chunk.toString().split(/\r?\n/)) {
      if (linea.trim()) console.log(`${prefijo} ${linea}`);
    }
  });
  proc.stderr.on('data', (chunk) => {
    for (const linea of chunk.toString().split(/\r?\n/)) {
      if (linea.trim()) console.error(`${prefijo} ${linea}`);
    }
  });
  proc.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`${prefijo} Finalizó con código ${code}`);
    }
  });

  procesos.push(proc);
  return proc;
}

function cerrarTodo() {
  for (const p of procesos) {
    if (!p.killed) p.kill();
  }
  process.exit(0);
}

process.on('SIGINT', cerrarTodo);
process.on('SIGTERM', cerrarTodo);

console.log('Iniciando CEREBRUM (Backend :4000 + Frontend :5173)...');
lanzar('BACKEND', '\x1b[36m', 'src/server.js', 'backend');
lanzar('FRONTEND', '\x1b[35m', 'node_modules/vite/bin/vite.js', 'frontend');

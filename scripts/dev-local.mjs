import { spawn } from 'node:child_process'

const processes = [
  spawn('.venv-tts/bin/python', ['scripts/local_tts_server.py'], {
    stdio: 'inherit',
  }),
  spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
  }),
]

function stopProcesses(signal = 'SIGTERM') {
  for (const child of processes) {
    if (!child.killed) child.kill(signal)
  }
}

process.on('SIGINT', () => {
  stopProcesses('SIGINT')
  process.exit(130)
})

process.on('SIGTERM', () => {
  stopProcesses()
  process.exit(143)
})

for (const child of processes) {
  child.on('exit', (code) => {
    if (code && code !== 130 && code !== 143) {
      stopProcesses()
      process.exit(code)
    }
  })
}

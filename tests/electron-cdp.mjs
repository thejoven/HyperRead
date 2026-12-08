/* global fetch, WebSocket */
import console from 'node:console'
import process from 'node:process'

const port = process.env.ELECTRON_DEBUG_PORT ?? '9223'
const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json())
const target = targets.find(item => item.type === 'page' && item.url.endsWith('/dist/index.html'))
if (!target) throw new Error('HyperRead production page was not found')

const socket = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true })
  socket.addEventListener('error', reject, { once: true })
})

let nextId = 0
const pending = new Map()
socket.addEventListener('message', event => {
  const message = JSON.parse(event.data)
  if (!message.id) return
  const handler = pending.get(message.id)
  if (!handler) return
  pending.delete(message.id)
  if (message.error) handler.reject(new Error(JSON.stringify(message.error)))
  else handler.resolve(message.result)
})

function call(method, params = {}) {
  const id = ++nextId
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
}

const expression = process.argv[2] ?? 'document.title'
const evaluation = await call('Runtime.evaluate', {
  expression,
  awaitPromise: true,
  returnByValue: true,
  userGesture: true,
})

if (evaluation.exceptionDetails) {
  console.error(JSON.stringify(evaluation.exceptionDetails, null, 2))
  process.exitCode = 1
} else {
  console.log(JSON.stringify(evaluation.result.value ?? evaluation.result.description ?? null, null, 2))
}

socket.close()

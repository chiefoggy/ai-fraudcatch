import { createServer } from 'node:http'
import { attachRelay } from '../server/realtime.js'

const server = createServer((_request, response) => {
  response.writeHead(426, { Upgrade: 'websocket' })
  response.end('WebSocket upgrade required.')
})
attachRelay(server, process.env)
export default server

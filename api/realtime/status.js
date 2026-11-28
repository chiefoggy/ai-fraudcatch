import { relayStatus } from '../../server/realtime.js'

export default function status(_request, response) {
  relayStatus(process.env, response)
}

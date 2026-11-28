import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'

const key = process.env.ELEVENLABS_API_KEY?.trim()
const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim()
if (!key || !voiceId) {
  console.error('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in your environment or .env.local.')
  process.exit(1)
}

const lines = JSON.parse(await readFile(new URL('demo-lines.json', import.meta.url), 'utf8'))
const text = lines.map((line) => line.text).join(' ')
const endpoint = new URL(
  'https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voiceId) + '/with-timestamps',
)
endpoint.searchParams.set('output_format', 'mp3_44100_128')
const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' }),
  signal: AbortSignal.timeout(60000),
})
if (!response.ok) throw new Error('ElevenLabs generation failed with HTTP ' + response.status)

const { audio_base64: encodedAudio, alignment } = await response.json()
if (typeof encodedAudio !== 'string' || !encodedAudio || alignment?.characters?.join('') !== text) {
  throw new Error('ElevenLabs returned incomplete audio or alignment. The existing recording was kept.')
}
let offset = 0
let previousTime = 0
const cues = lines.map(({ text: line, cuePhrase, ...alert }) => {
  const cueEnd = line.indexOf(cuePhrase) + cuePhrase.length
  if (!line.includes(cuePhrase)) throw new Error('Missing cue phrase')
  const at = alignment.character_end_times_seconds?.[offset + cueEnd - 1]
  if (!Number.isFinite(at) || at <= previousTime) {
    throw new Error('ElevenLabs returned invalid cue times. The existing recording was kept.')
  }
  offset += line.length + 1
  previousTime = at
  return { at, ...alert }
})

const hash = createHash('sha256').update(Buffer.from(encodedAudio, 'base64')).digest('hex').slice(0, 12)
const audioPath = 'singapore-mas-' + hash + '.mp3'
await writeFile(new URL('../public/' + audioPath, import.meta.url), Buffer.from(encodedAudio, 'base64'))
await writeFile(new URL('../src/demoRecording.json', import.meta.url),
  JSON.stringify({ provider: 'ElevenLabs', audioPath, cues }, null, 2) + '\n')
console.log('Saved the ElevenLabs recording and ' + cues.length + ' timed alerts.')

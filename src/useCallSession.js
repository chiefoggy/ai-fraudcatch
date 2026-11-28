import { useEffect, useRef, useState } from 'react'
import { readTactic } from './realtime'

function openRelay(run, onEvent, onFailure) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  const socket = new WebSocket(`${protocol}//${location.host}/api/realtime`)
  run.socket = socket
  return new Promise((resolve, reject) => {
    let ready = false
    const fail = (message) => {
      if (run.abort.signal.aborted) return
      if (ready) onFailure(message)
      else reject(new Error(message))
    }
    run.abort.signal.addEventListener('abort', () => reject(run.abort.signal.reason), { once: true })
    socket.onmessage = ({ data }) => {
      let event
      try {
        event = JSON.parse(data)
      } catch {
        return
      }
      switch (event.type) {
        case 'session.created':
          return
        case 'session.updated':
          ready = true
          resolve(socket)
          return
        case 'response.audio.delta':
        case 'response.output_audio.delta':
          return
        case 'relay.error':
          fail(event.message)
          return
        default:
          onEvent(event)
      }
    }
    socket.onerror = () => fail('The live service could not connect. Try starting the session again.')
    socket.onclose = () => fail('The listening session disconnected. Start a new session to resume.')
  })
}

function release(run) {
  if (!run) return
  run.abort.abort()
  clearTimeout(run.finishTimer)
  run.player?.pause()
  run.stream?.getTracks().forEach((track) => track.stop())
  if (run.context && run.context.state !== 'closed') void run.context.close().catch(() => {})
  run.socket?.close()
}

export default function useCallSession() {
  const active = useRef(null)
  const [status, setStatus] = useState('standby')
  const [mode, setMode] = useState(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)
  const [feedEntries, setFeedEntries] = useState([])
  const [configured, setConfigured] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    let pending = false
    async function checkAvailability() {
      if (pending) return
      pending = true
      try {
        const response = await fetch('/api/realtime/status', { signal: controller.signal, cache: 'no-store' })
        const available = response.ok && (await response.json()).configured === true
        if (!controller.signal.aborted) setConfigured(available)
      } catch {
        if (!controller.signal.aborted) setConfigured(false)
      } finally {
        pending = false
      }
    }
    void checkAvailability()
    window.addEventListener('focus', checkAvailability)
    const interval = setInterval(checkAvailability, 30000)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', checkAvailability)
      controller.abort()
      release(active.current)
      active.current = null
    }
  }, [])

  function finish(run, nextStatus, message = '') {
    if (active.current !== run) return
    active.current = null
    release(run)
    setError(message)
    setStatus(nextStatus)
  }

  function addEntry(run, entry) {
    if (active.current !== run) return
    const id = entry.id || crypto.randomUUID()
    if (run.entryIds.has(id)) return
    run.entryIds.add(id)
    setFeedEntries((previous) => [{ ...entry, id, time: new Date() }, ...previous])
  }

  async function start(nextMode, demo) {
    if (active.current || (nextMode !== 'demo' && !configured)) return
    const run = { abort: new AbortController(), entryIds: new Set() }
    const sampleUrl = demo && `${import.meta.env.BASE_URL}${demo.audioPath}`
    active.current = run
    setMode(nextMode)
    setError('')
    setProgress(0)
    setFeedEntries([])
    setStatus('connecting')
    const checkActive = () => run.abort.signal.throwIfAborted()
    const fail = (message) => finish(run, 'error', message)

    try {
      if (nextMode === 'demo') {
        const player = new Audio(sampleUrl)
        run.player = player
        player.ontimeupdate = () => {
          if (active.current !== run) return
          if (player.duration) setProgress(player.currentTime / player.duration)
          for (const cue of demo.cues) {
            if (player.currentTime >= cue.at) addEntry(run, cue)
          }
        }
        player.onended = () => finish(run, 'finished')
        player.onerror = () => fail('The sample audio could not be loaded.')
        await player.play()
        checkActive()
        setStatus('listening')
        return
      }

      if (nextMode === 'mic' && !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone capture requires localhost or a secure HTTPS connection.')
      }
      const context = new AudioContext({ sampleRate: 24000 })
      run.context = context
      await context.resume()
      checkActive()
      if (nextMode === 'mic') {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
        })
        if (run.abort.signal.aborted) stream.getTracks().forEach((track) => track.stop())
        checkActive()
        run.stream = stream
        stream.getAudioTracks().forEach((track) => {
          track.onended = () => fail('The microphone stopped. Reconnect it and start a new session.')
        })
      }
      const socket = await openRelay(run, (event) => {
        if (nextMode === 'live-demo') {
          if (event.type === 'relay.sample_finished') finish(run, 'finished')
          if (event.type === 'relay.turn_clear') {
            addEntry(run, { id: event.id, title: 'Speech reviewed', detail: 'No tactics were flagged in this segment.' })
          }
        }
        const threat = readTactic(event)
        if (threat) addEntry(run, threat)
      }, fail)
      checkActive()
      await context.audioWorklet.addModule('/pcm-capture.js')
      checkActive()
      const capture = new AudioWorkletNode(context, 'pcm-capture', {
        channelCount: 1,
        channelCountMode: 'explicit',
      })
      capture.port.onmessage = ({ data }) => {
        if (socket.readyState !== WebSocket.OPEN) return
        if (socket.bufferedAmount > 256 * 1024) {
          fail('The connection could not keep up with the audio. Try again.')
          return
        }
        socket.send(data)
      }
      const sink = context.createGain()
      sink.gain.value = 0
      capture.connect(sink).connect(context.destination)

      if (nextMode === 'mic') {
        context.createMediaStreamSource(run.stream).connect(capture)
      } else {
        const response = await fetch(sampleUrl, { signal: run.abort.signal })
        if (!response.ok) throw new Error('The sample audio could not be loaded.')
        const sample = await context.decodeAudioData(await response.arrayBuffer())
        checkActive()
        const source = context.createBufferSource()
        // Trailing silence gives server VAD time to commit the final spoken turn.
        source.buffer = context.createBuffer(1, sample.length + context.sampleRate * 3, context.sampleRate)
        source.buffer.copyToChannel(sample.getChannelData(0), 0)
        source.connect(capture)
        source.connect(context.destination)
        source.onended = () => {
          if (active.current !== run || socket.readyState !== WebSocket.OPEN) return
          socket.send('finish-sample')
          run.finishTimer = setTimeout(() => fail('OpenAI did not finish analyzing the sample. Try again.'), 20000)
        }
        source.start()
      }
      setStatus('listening')
    } catch (failure) {
      fail(failure.name === 'NotAllowedError' ? 'Microphone access was denied. Allow access or play the sample demo.' : failure.message)
    }
  }

  async function togglePause() {
    const run = active.current
    if (!run?.player || !['listening', 'paused'].includes(status)) return
    if (status === 'listening') {
      run.player.pause()
      setStatus('paused')
      return
    }
    try {
      await run.player.play()
      if (active.current === run) setStatus('listening')
    } catch {
      finish(run, 'error', 'Playback could not resume. Start the demo again.')
    }
  }

  function reset() {
    if (active.current) return
    setStatus('standby')
    setProgress(0)
    setFeedEntries([])
    setError('')
    setMode(null)
  }

  return {
    togglePause, reset,
    status, mode, error, progress, feedEntries, configured, start,
    stop: () => active.current && finish(active.current, 'finished'),
  }
}

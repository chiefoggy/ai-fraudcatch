import {
  AudioLines, ChevronRight, CircleAlert, Ear, Fingerprint, LockKeyhole,
  Maximize2, Minimize2, Mic, Pause, Play, Shield, ShieldAlert, Square, Timer, UserRoundX, VolumeX,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { demoScenarios } from './demoScenarios'
import StatusIndicator from './StatusIndicator'
import CallStage from './CallStage'
import ThreatFeed from './ThreatFeed'
import { tactics } from './realtime'
import useCallSession from './useCallSession'

const guide = [
  { tactic: 'AUTHORITY_SPOOFING', Icon: Fingerprint },
  { tactic: 'FALSE_URGENCY', Icon: Timer },
  { tactic: 'ISOLATION', Icon: UserRoundX },
  { tactic: 'FEAR_MONGERING', Icon: ShieldAlert },
]

function Wordmark() {
  return (
    <div className="wordmark">
      <span className="brand-icon"><Shield size={20} /></span>
      <span>Fraud-Catch Live</span>
    </div>
  )
}

export default function ScamCoachView() {
  const { status, mode, error, progress, feedEntries, configured, start, stop, reset, togglePause } = useCallSession()
  const [scenario, setScenario] = useState('police')
  const [presenting, setPresenting] = useState(false)
  useEffect(() => {
    const leave = (event) => { if (event.key === 'Escape') setPresenting(false) }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [])
  const selectedDemo = demoScenarios[scenario]
  const sourceLabel = mode === 'mic'
    ? 'Microphone · OpenAI Realtime'
    : `${selectedDemo.title} · ${mode === 'demo' ? 'Scripted sample' : 'OpenAI Realtime'}`
  const active = status === 'connecting' || status === 'listening' || status === 'paused'

  return (
    <div className={presenting ? "app-shell presenting" : "app-shell"}>
      <header className="topbar" data-od-id="topbar">
        <div className="container topbar-content">
          <Wordmark />
          <div className="header-tools">
            <button className="present-toggle" aria-pressed={presenting} onClick={() => setPresenting(value => !value)}>
              {presenting ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
              {presenting ? 'Exit presentation' : 'Present'}
            </button>
            <StatusIndicator status={status} />
          </div>
        </div>
      </header>

      <main className="container main-content">
        <section className="page-intro" aria-labelledby="page-heading" data-od-id="call-monitor">
          <h1 id="page-heading">Call monitor</h1>
          <p>Put the caller on speakerphone to see suspected manipulation tactics during the call.</p>
        </section>

        <section className="controls" aria-labelledby="session-heading" data-od-id="audio-controls">
          <div className="controls-row">
            <div className="session-info">
              <span className="session-icon"><AudioLines size={22} /></span>
              <div>
                <h2 id="session-heading">Audio source</h2>
                <p>{active ? sourceLabel : 'No audio source active'}</p>
              </div>
            </div>
            <div className="session-buttons">
              {!active && (
                <div className="demo-controls">
                  <label className="demo-select">
                    <span>Demo scenario</span>
                    <select value={scenario} onChange={(event) => { reset(); setScenario(event.target.value) }}>
                      {Object.entries(demoScenarios).map(([id, demo]) => <option key={id} value={id}>{demo.label}</option>)}
                    </select>
                  </label>
                  <button className="button secondary-button" onClick={() => start('demo', selectedDemo)}><Play size={16} /> Play demo</button>
                </div>
              )}
              {mode === 'demo' && (status === 'paused' || status === 'listening') && (
                <button className="button secondary-button" onClick={togglePause}>
                  {status === 'paused' ? <><Play size={15}/> Resume</> : <><Pause size={15}/> Pause</>}
                </button>
              )}
              <button className="button primary-button" disabled={!active && configured !== true} onClick={active ? stop : () => start('mic')}>
                {active ? <><Square size={15} /> End session</> : <><Mic size={17} /> {configured === null ? 'Checking live service' : configured ? 'Start listening' : 'Live listening unavailable'}</>}
              </button>
            </div>
          </div>
          {active && mode === 'demo' && (
            <progress className="sample-progress" aria-label="Demo playback" max="1" value={progress} />
          )}
        </section>
        {error && <p className="error-banner" role="alert"><CircleAlert size={17} />{error}</p>}
        <div className="session-note">
          <p><LockKeyhole size={14} /> {configured === false ? 'Recorded demos are available while the live service is offline.' : 'Live sessions send captured audio to OpenAI.'}</p>
          {configured && !active && <button onClick={() => start('live-demo', selectedDemo)}>Analyze sample with OpenAI <ChevronRight size={15} /></button>}
        </div>

        <CallStage demo={selectedDemo} mode={mode} status={status} progress={progress} entries={feedEntries} presenting={presenting} />
        <div className="dashboard-grid">
          <ThreatFeed status={status} entries={feedEntries} />
          <aside className="panel guide" aria-labelledby="guide-heading" data-od-id="tactic-guide">
            <div className="panel-heading">
              <div className="panel-title"><Ear size={19} /><h2 id="guide-heading">What we listen for</h2></div>
            </div>
            <ul className="guide-list">
              {guide.map(({ tactic, Icon }) => (
                <li key={tactic}>
                  <span className="guide-icon"><Icon size={17} /></span>
                  <div><h3>{tactics[tactic].title}</h3><p>{tactics[tactic].description}</p></div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
      <footer className="container footer" data-od-id="observer-mode">
        <span><VolumeX size={15} /> Silent observer mode</span>
      </footer>
    </div>
  )
}

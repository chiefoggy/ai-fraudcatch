import { useState } from 'react'
import { AudioLines, Captions, Radio } from 'lucide-react'
import signals from './demoSignals.json'
import { tactics } from './realtime'

const timecode = (seconds) => {
  const whole = Math.max(0, Math.floor(seconds))
  return [Math.floor(whole / 60), whole % 60].map(value => String(value).padStart(2, '0')).join(':')
}

export default function CallStage({ demo, mode, status, progress, entries, presenting }) {
  const [captionsOn, setCaptionsOn] = useState(true)
  const scripted = mode === 'demo'
  const showSample = status === 'standby' || scripted
  const signal = showSample && signals[demo.audioPath]
  const seconds = signal && scripted ? signal.duration * progress : 0
  const caption = signal && scripted && signal.captions.filter(([at]) => at <= seconds).at(-1)
  const alerts = entries.filter(entry => entry.tactic)
  const latest = alerts[0]
  const peak = Math.max(0, ...alerts.map(entry => entry.risk_score))
  const tone = peak >= 6 ? 'danger' : peak > 0 ? 'caution' : 'neutral'
  const reading = status === 'standby' ? 'Selected recording' : mode === 'mic' ? 'Live microphone' : scripted ? 'Scripted playback' : 'Live sample analysis'
  const primary = presenting && latest ? latest.suggested_counter : caption && captionsOn ? caption[1] :
    mode === 'mic' ? 'Microphone session' : demo.title
  return (
    <section className={'call-stage stage-' + tone} data-od-id="call-stage" aria-label="Call overview">
      <div className="stage-main">
        <div className="stage-copy">
          <span className="stage-label"><Radio size={15} />{presenting && latest ? tactics[latest.tactic].title : reading}</span>
          <p className={'stage-line' + (presenting && latest ? ' stage-directive' : '')}
             lang={caption && captionsOn && primary === caption[1] && demo.audioPath.includes('mandarin') ? 'zh-Hans' : 'en'}>{primary}</p>
          {presenting && latest && caption && captionsOn && <p className="secondary-caption" lang={demo.audioPath.includes('mandarin') ? 'zh-Hans' : 'en'}>{caption[1]}</p>}
        </div>
        <div className="stage-meter">
          <span className="stage-label">{peak ? 'Peak risk score' : 'Threat alerts'}</span>
          <div className="meter-number">{peak || alerts.length}{peak > 0 && <small>/10</small>}</div>
          <div className="meter-track" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < peak ? 'on' : ''} />)}</div>
        </div>
      </div>
      {signal && (
        <div className="recording-timeline">
          <div className="timeline-heading">
            <span className="stage-label"><AudioLines size={16}/>Recording timeline</span>
            <button className="caption-toggle" aria-pressed={captionsOn} onClick={() => setCaptionsOn(value => !value)}><Captions size={17}/> Captions {captionsOn ? 'on' : 'off'}</button>
          </div>
          <div className="waveform" aria-hidden="true">
            {signal.peaks.map((value, i) => <i key={i} className={scripted && i / signal.peaks.length < progress ? 'played' : ''} style={{height: Math.max(2, value) + '%'}} />)}
            {scripted && entries.map(entry => Number.isFinite(entry.at) && <b key={entry.id} className={entry.tactic ? 'threat-mark' : 'note-mark'} style={{left: (100 * entry.at / signal.duration) + '%'}} />)}
            {scripted && <span className="playhead" style={{left: (100 * progress) + '%'}} />}
          </div>
          <div className="timeline-times"><span>{timecode(seconds)}</span><span>{timecode(signal.duration)}</span></div>
        </div>
      )}
    </section>
  )
}

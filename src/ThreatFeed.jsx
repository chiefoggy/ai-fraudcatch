import { Activity, AudioLines, MessageSquare } from 'lucide-react'
import AlertCard from './AlertCard'

const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

function Observation({ entry }) {
  return (
    <li className="feed-observation">
      <MessageSquare size={18} />
      <div><h3>{entry.title}</h3><p>{entry.detail}</p></div>
      <time dateTime={entry.time.toISOString()}>{clock.format(entry.time)}</time>
    </li>
  )
}

const emptyContent = {
  standby: ['Listening is off', 'Start listening or play the demo to populate this feed.'],
  connecting: ['Opening audio source', 'Alerts will appear once listening begins.'],
  paused: ['Playback paused', 'Resume to continue the recording.'],
  listening: ['Listening…', 'No tactics flagged yet.'],
  finished: ['No tactics flagged', 'Start another session whenever you’re ready.'],
  error: ['Listening unavailable', 'Resolve the connection issue or try the sample demo.'],
}

export default function ThreatFeed({ status, entries }) {
  const alertCount = entries.filter((entry) => entry.tactic).length
  const [title, description] = emptyContent[status]
  return (
    <section className="panel feed" aria-labelledby="feed-heading" data-od-id="threat-feed">
      <div className="panel-heading">
        <div className="panel-title"><Activity size={19} /><h2 id="feed-heading">Threat feed</h2></div>
        <span className="alert-count">{alertCount} {alertCount === 1 ? 'alert' : 'alerts'}</span>
      </div>
      <div role="log" aria-label="Call observations and threat alerts" aria-relevant="additions" aria-live="polite">
        {entries.length ? (
          <ul className="alert-list">
            {entries.map((entry) => entry.tactic
              ? <AlertCard key={entry.id} threat={entry} />
              : <Observation key={entry.id} entry={entry} />)}
          </ul>
        ) : (
          <div className="feed-empty">
            <span className="feed-empty-icon"><AudioLines size={25} /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        )}
      </div>
    </section>
  )
}

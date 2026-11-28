export const statusLabels = {
  standby: 'Standby',
  connecting: 'Connecting…',
  paused: 'Paused',
  listening: 'Listening…',
  finished: 'Session ended',
  error: 'Connection unavailable',
}

export default function StatusIndicator({ status }) {
  return (
    <div className={`status-indicator status-${status}`} role="status">
      <span className="status-dot" />
      {statusLabels[status]}
    </div>
  )
}

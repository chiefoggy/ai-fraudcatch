import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, CircleAlert, ShieldAlert, Timer, UserRoundX } from 'lucide-react'
import { tactics } from './realtime'

const icons = { AUTHORITY_SPOOFING: ShieldAlert, FALSE_URGENCY: Timer, ISOLATION: UserRoundX, FEAR_MONGERING: CircleAlert }
const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

export default function AlertCard({ threat }) {
  const reducedMotion = useReducedMotion()
  const Icon = icons[threat.tactic]
  const { title, description } = tactics[threat.tactic]
  const high = threat.risk_score >= 6

  return (
    <motion.li
      className={`alert-card ${high ? 'high-risk' : 'caution-risk'}`}
      layout={!reducedMotion}
      initial={reducedMotion ? false : { y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 430, damping: 28 }}
    >
      <div className="alert-top">
        <span className="alert-icon"><Icon size={21} /></span>
        <div className="alert-copy">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <div className="alert-meta">
          <span><b>{threat.risk_score}/10</b> {high ? 'High risk' : 'Caution'}</span>
          <time dateTime={threat.time.toISOString()}>{clock.format(threat.time)}</time>
        </div>
      </div>
      <div className={`alert-action ${high && threat.suggested_counter.toLowerCase() === 'hang up immediately' ? 'urgent-action' : ''}`}>
        <ArrowRight size={20} /> {threat.suggested_counter}
      </div>
    </motion.li>
  )
}

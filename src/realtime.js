export const tactics = {
  AUTHORITY_SPOOFING: { title: 'Authority spoofing', description: 'Claims to represent a trusted institution.' },
  FALSE_URGENCY: { title: 'False urgency', description: 'Invents a deadline to pressure you into acting.' },
  ISOLATION: { title: 'Isolation', description: 'Discourages you from checking with someone else.' },
  FEAR_MONGERING: { title: 'Fear mongering', description: 'Uses alarming claims to push a decision.' },
}

export function readTactic(event) {
  if (event.type !== 'response.function_call_arguments.done' || event.name !== 'flag_tactic') return null
  try {
    const { tactic, risk_score, suggested_counter } = JSON.parse(event.arguments)
    if (!Object.hasOwn(tactics, tactic) || !Number.isFinite(risk_score) || risk_score < 1 || risk_score > 10 ||
        typeof suggested_counter !== 'string' || suggested_counter.length > 90) return null
    const counter = suggested_counter.trim().split(/\s+/)
    if (counter.length !== 3 || counter.some((word) => !/\p{L}/u.test(word))) return null
    return { id: event.call_id || event.item_id || event.event_id, tactic, risk_score, suggested_counter: counter.join(' ') }
  } catch {
    return null
  }
}

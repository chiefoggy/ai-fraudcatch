import police from './demoRecording.json'
import clinic from './clinicRecording.json'
import mandarin from './mandarinRecording.json'

export const demoScenarios = {
  police: { title: 'Singapore MAS impersonation', label: 'MAS impersonation (English)', ...police },
  clinic: { title: 'Singapore clinic reminder', label: 'Clinic reminder (legitimate)', ...clinic },
  mandarin: { title: 'Police impersonation in Mandarin', label: 'Police impersonation (Mandarin)', ...mandarin },
}

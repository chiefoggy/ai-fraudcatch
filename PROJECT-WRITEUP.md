# Fraud-Catch Live

The caller gives you an officer ID before you have a chance to ask for one. He introduces himself as Inspector Tan from the Monetary Authority of Singapore and says someone used your DBS account to launder money. Then he mentions an arrest warrant. By the time he tells you to keep the call secret and move your money via PayNow, less than a minute has passed since he said hello.

Fraud-Catch Live is designed for that moment. It listens to a speakerphone conversation through a browser microphone and puts a short instruction on screen when it detects a possible manipulation tactic. It stays silent, so the person taking the call can hear the caller and read the warning at the same time. An instruction such as “Hang up immediately” is short enough to act on while someone is still talking.

The English demo lets you hear how that pressure builds. A Singaporean voice from ElevenLabs delivers the fictional call. When the caller says “do not tell your family members,” an isolation alert appears. When he gives you less than fifteen minutes to transfer your balances, the screen says “Hang up immediately.” A second recording uses Mandarin to demonstrate police impersonation. Both recordings give an audience time to hear the caller’s words and connect them to a particular warning.

The third recording is a routine clinic reminder. The caller explains the appointment time and tells the listener they can call back using the number on the clinic website. The feed records that invitation to check independently, and the alert count stays at zero. Played alongside the police call, the clinic example gives an audience a concrete question to consider. What happens when the listener wants time to verify the story?

A presenter can pause a call just after a suspicious phrase and let the audience decide what they would do next. The waveform shows where they are in the recording. Captions follow the dialogue, including Chinese characters in the Mandarin demo. Presentation mode enlarges the suggested action so people at the back of a room can read it. The prerecorded demos use timed cues, which keeps the same teaching moments available on every replay.

Live listening works differently. With a server-side OpenAI API key configured, the app streams microphone audio to OpenAI Realtime. When the model flags a tactic, the dashboard displays its category, risk score, and suggested response. A high score reflects the model’s assessment of what it heard. The app cannot establish who is on the other end of the line, and a quiet feed cannot establish that a caller is trustworthy.

The aim is modest and practical. A person under pressure may need only a few seconds to pause, end a call, or check a claim with someone they trust. Fraud-Catch Live gives them a visible prompt to take those seconds.

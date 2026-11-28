# Fraud-Catch Live

A React 18 dashboard for observing a speakerphone call through a browser
microphone. It displays suspected social-engineering tactics and short suggested
actions. Audio plays only when you run one of the prerecorded demos.

[Watch the narrated submission demo](media/Fraud-Catch-Live-demo.mp4). The recording shows the English and Mandarin impersonation calls, the clinic reminder, and the earlier English police scenario.

## Run locally

Use Node.js 22.13 or newer and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview
```

Open the localhost URL printed in the terminal. Under **Demo scenario**, choose
a call and select **Play demo**. The English MAS impersonation starts with a caller posing as Inspector Tan. Four timed alerts mark the claim of authority, the arrest threat, the demand for secrecy, and the 15-minute PayNow deadline. Select **Present** for larger instructions, or pause to discuss the last phrase. The clinic reminder shows routine observations with zero alerts. The Mandarin recording demonstrates police impersonation. All three recordings work without an API key.

### Generate the Singapore English recording

Choose or design a Singapore English voice in ElevenLabs and set
`ELEVENLABS_VOICE_ID` to its ID. Supply `ELEVENLABS_API_KEY` through your local
environment or untracked `.env.local` file. Then run `pnpm generate:demo`. The generator uses the spoken script
in `scripts/demo-lines.json` and sets the alert cues from ElevenLabs' alignment.
Build the site again after replacing the recording.

The MAS demo uses the ElevenLabs Singapore English voice Kai. The clinic call uses Azure Speech's Singapore English voice Luna and the Mandarin call uses Xiaoxiao.

## Use live analysis

1. Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` to an API key
   with Realtime access. Restart the server after editing the file.
2. Choose **Start listening** and grant microphone access. For a phone call,
   play the caller on speakerphone within the microphone's range. The browser
   captures all sound it can hear, including anyone speaking nearby.
3. Choose a demo, then select **Analyze sample with OpenAI** to stream its recording
   directly to Realtime without granting microphone access.

The local server holds the API key and relays mono 24 kHz PCM over WebSocket.
Realtime detects speech boundaries and the dashboard displays validated
`flag_tactic` arguments as they arrive. Alert latency depends on speech pauses
and service response time. The app does not establish caller identity or
separate speakers from a mixed microphone input.

For source editing, `pnpm dev` starts the Vite development server with the same
relay. A static deployment of `dist/` can play the scripted demo and requires a
separate relay for live analysis.

## Deploy to Vercel

From the project directory, run `pnpm exec vercel login` and `pnpm exec vercel deploy --prod`. The static recordings work without credentials. Live analysis uses the server-side Realtime relay and requires OPENAI_API_KEY in the deployment environment.

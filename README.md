# SoundSteps

SoundSteps is a local-first listen-and-spell phonics app. A learner hears a word,
types its spelling, and receives a prewritten sound-to-letter build path with the
phonics and spelling rules used by that word.

## Current capabilities

- Eight listen-and-spell lessons
- Progressive letter reveal synchronized with the spoken guide
- Prewritten, child-facing sound-to-letter instructions
- A reusable catalog of phonics and spelling rules
- Final spoken and visible recap of every rule used
- Local Qwen3-TTS neural voice on Apple Silicon
- Device speech fallback when the local TTS service is unavailable
- Progress saved in `localStorage`
- No account, database, paid model API, microphone, or speech-recognition model

## Run locally

```bash
npm install
npm run tts:setup
npm run dev:local
```

The first TTS setup downloads the Qwen3-TTS VoiceDesign model. Generated speech
is cached locally in `.local-tts-cache`, so there is no per-request API charge.
The model is prompted as an Indian-English primary-school teacher.

`npm run dev` runs only the web app and falls back to a device voice when the
local Qwen service is unavailable.

## Verify

```bash
npm run lint
npm test
npm run build
```

PWA generation is disabled by default because the current Vite/PWA plugin
combination leaves the build process open on this machine. Enable it explicitly
with `VITE_ENABLE_PWA=true` when testing that integration.

## Architecture

```text
saved spelling lesson
  -> sound chunks and progressive letter positions
  -> saved phonics-rule IDs
  -> deterministic feedback segments
  -> local Qwen TTS or device speech fallback

typed answer -> normalized exact spelling check
progress -> localStorage
```

Lesson content lives in `src/data/spellingLessons.ts`. Reusable rules live in
`src/data/phonicsRules.ts`. Feedback construction is isolated in
`src/lib/spelling.ts`; it does not generate lesson explanations on demand.

# AITH Speaking Club — AI assistant

The "useful AI member" of the AI Talent Hub English Speaking Club. After each meeting the host uploads the recording (or pastes a transcript) and gets a report with:

- a short summary and highlights
- **words worth keeping** (vocabulary with level and examples)
- useful discussion phrases
- things to read, watch or listen to
- **ideas for next meeting** with discussion questions
- **personal language notes** for each speaker (host-only, can be sent privately)

and a **Copy for Telegram** button for the club group.

Tested: a 1-hour, 3-person recording transcribes in ~25 s and the notes take ~10 s more.

Stack: Cloudflare Pages + Pages Functions + D1 (free tier) · Deepgram `nova-3` for speech-to-text with speaker separation · DeepSeek for analysis.

## How a host uses it

1. Open the site → **New report** → enter the host passcode (once per browser).
2. Fill in date, topic, host; upload the Zoom/Telemost recording (video or audio, any length) or paste the transcript. For videos, the browser keeps only the sound before uploading (Mediabunny, `public/vendor/`), so a 1-hour video becomes a 15–60 MB audio file and the video never leaves the computer.
3. Name the speakers ("Speaker 0" → "Anna").
4. Wait ~1 minute → report page → **Copy for Telegram** → paste in the group. Use **Copy message for …** to send personal notes privately.

Ask everyone before recording. Audio is not stored; transcripts and personal notes are visible only with the host passcode.

## Project layout

```
public/            static site (index, new report, report page) + js/ + styles.css
functions/api/     Pages Functions: transcribe, generate, meetings, check, passcode middleware
lib/               shared server code: prompts, DeepSeek client, http helpers
schema.sql         D1 schema
scripts/seed.sql   demo meeting for local testing
```

The design follows the ai.itmo.ru palette (orange `#FA5416`, `#111`, `#5A5A61`, `#F5F5FA`) and was reviewed against Apple's HIG foundations (contrast, type scale, 44px targets, dark mode, reduced motion).

## Local development

```bash
cp .dev.vars.example .dev.vars        # put your keys + a passcode in it
npx wrangler d1 execute aith-speaking-club --local --file=schema.sql
npx wrangler d1 execute aith-speaking-club --local --file=scripts/seed.sql   # optional demo
npx wrangler pages dev --port 8788
```

## Deploy (Cloudflare, free)

```bash
npx wrangler login
npx wrangler d1 create aith-speaking-club          # copy database_id into wrangler.toml
npx wrangler d1 execute aith-speaking-club --remote --file=schema.sql
npx wrangler pages project create aith-speaking-club --production-branch main
npx wrangler pages secret put DEEPGRAM_API_KEY --project-name aith-speaking-club
npx wrangler pages secret put DEEPSEEK_API_KEY --project-name aith-speaking-club
npx wrangler pages secret put HOST_PASSCODE    --project-name aith-speaking-club
npx wrangler pages deploy
```

## Roadmap

- v1: Telegram bot that posts the report and runs a topic poll in the group
- Topic voting on the site
- Live assistant during the meeting
- Spanish meeting (Deepgram `language=es`, prompts in Spanish)

# Pace: your AI study team

Pace connects to Quercus (UofT's Canvas) and gives every student a small team of **AI agents, powered by Google Gemini**. They plan your week around your real life, keep your notes for every course (recording a class turns it into notes you can trace back to the lecture), and measure how well you actually know each topic. Deadlines are only the starting point.

Built for **Hack the Valley 11**. Runs entirely on free tiers: Gemini API free tier, Vercel Hobby, Supabase Free and Resend free.

![Today](docs/today.png)

## The agents

| Agent | What it does | How |
| --- | --- | --- |
| **Command bar** (⌘K) | One box for everything: "I work Tuesday 5 to 10", "Open my CSC263 notes", "Quiz me on heaps". | Gemini **function calling** picks the right agent and extracts its arguments, then the app runs it. |
| **Planner** | Fits every assignment step into the hours you have each day. Takes plain-English changes to your week. Flags crunch days, missing rest days and deadlines that won't fit, and writes a weekly coaching note. | Deterministic earliest-deadline-first scheduler in Toronto time. Gemini turns your message into per-day hour changes (structured output). |
| **Study** | Your notes, one list per course in date order. A note is a clean page you type on, with its date in the top right corner: change the date and the note moves to its place in the list. Press **Record** on any note to record the class while you write (see below). | Notes save as you type, and an untitled note gets a title from what's on it. Recorded classes are transcribed and written up by Gemini while they record, following an editable Markdown guide, with every line keeping its transcript source, and the notes stay yours to edit. |
| **Performance** | Reads your real Quercus grades per course (average, trend, late and missed work) and your topic mastery, then tells you where to focus. Quizzes you on any topic to measure proficiency. | Gemini writes 5-question quizzes graded in the browser. Mastery is a weighted moving score per topic. Gemini writes insights from the numbers. |
| **Career agent** (Internships) | Tracks practicum, internship, co-op and conference applications. A list split into **Priority** (starred, soonest deadline first) and **By relevance** (ranked by fit with your background and location). Each opportunity gets a dated application plan (what to prioritize, which parts of your background to lead with, what's easy to miss) and a personalized cover letter. | Gemini structured output over your profile and the posting. Plan steps are dated back from the deadline with a two-day buffer. |
| **Scout** | Every morning it searches the web for internships, practicums and conferences that fit your profile, checks the companies you watch (Deloitte, KPMG, TD, CIBC, Digital Health Canada and GFT by default) and looks at Canadian startups. Roles are in Canada unless one abroad sponsors a visa. New finds sit at the top of the roles table and in the morning email, and nothing is added until you say so. | Gemini with **Google Search grounding** (free tier, 3 searches a day), run by a Vercel Cron job. Dead links fall back to the search source; expired postings and repeats are dropped. |
| **Assignment coach** | Breaks any assignment into steps with hour estimates and easy-to-miss requirements, finds resources, and answers questions from the instructor's instructions. | Gemini with JSON schemas over the Quercus description. |

Every agent has a rule-based fallback, so the app works without a key and never shows a blank screen in a demo.

| Study: a course's notes, in date order | Performance and quiz |
| --- | --- |
| ![Study](docs/study.png) | ![Performance](docs/performance.png) |

| Planner | Command bar | Phone |
| --- | --- | --- |
| ![Planner](docs/planner.png) | ![Command bar](docs/command-bar.png) | ![Mobile](docs/mobile.png) |

## Notes and class recordings

Every course in **Study** is a list of your notes, oldest first. **+ New note** opens an empty page dated today, with the cursor in the title; what you type saves as you go. Click the date in the top right corner to change it, and the note moves to that day in the course's list.

A note is written like Markdown and shows formatted as you type: `#` makes a heading, `-` a list, `1.` a numbered list, `[ ]` a to-do, `>` a quote, ` ``` ` a code block, and `**bold**` turns bold. Paste Markdown (from a `.md` file, a code editor or an AI chat) and it comes in as headings, lists, to-dos, tables and links rather than `#` and `-`; paste from a web page or a doc and its formatting is kept. Scripts, images and unsafe links in what you paste are dropped. Your notes are stored as Markdown, so **Copy as Markdown** and the class notes read them as you wrote them, and notes written before keep their lines.

**Record** on a note uses your laptop or phone mic and turns the class into a transcript and notes to study from, under your own: **In short** (the gist), **Key takeaways**, a **To do** list of what you were told to do, notes by topic with the points the lecturer stressed or said are on a test flagged **Exam**, **Key terms**, and **Check yourself** questions whose answers open on a click. Class notes are written only from the transcript: every line keeps the transcript segments it came from, and hovering (or tapping) it shows the exact words, highlights them in the transcript side panel and can play the audio from that moment. Lines Gemini returns without a valid source are dropped, and the page says how many.

- Keep typing your own notes while it records. They tell Gemini what mattered to you, but every written line still needs a transcript source.
- The recorder stays with you. It floats at the bottom of every page, so you can open your planner or another course mid-class and it keeps recording; the note's name on it takes you back, and **Stop** works from any page, with the recorder saying when the notes are ready. Above it, live captions show what's being said as it's said, a few words at a time; **Transcript** on the recorder opens everything so far and collapses it again, with each minute replaced by Gemini's transcript about a minute after it's said. Only closing or reloading the tab ends a recording, and Pace asks first.
- The live captions run on your device, in any modern browser, and cost nothing: a small speech model ([Moonshine](https://github.com/moonshine-ai/moonshine) tiny, about 28 MB, downloaded from Hugging Face the first time you record and kept by the browser) and a voice detector ([Silero VAD](https://github.com/snakers4/silero-vad)) run in a background worker with [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/). While someone talks, what they've said so far is read again every half second or so; when they pause, the line is finished. While the model downloads, the browser's own captions fill in where it has them (Chrome, Edge, Safari), and what was said in the meantime is captioned once it's ready. No audio leaves your device for the captions.
- A long class is written up while it records: every 10 minutes of transcript gets its own notes, which build up on the page as the class goes on. When you stop, Pace writes the last few minutes and an overview of the whole class at the same time, joins up topics the class came back to, and adds the summary, takeaways and questions, so the notes are ready seconds after the last minute is transcribed. While it records, the note says when the next notes are due. A class of 25 minutes or less is written in one go. That adds about one Gemini call for every 10 minutes of class, on the same free key.
- The class notes are yours to edit: **✎ Edit** above them (or **Edit class notes** in the ⋯ menu) lets you reword or delete any line and add your own to the summary, takeaways, to-dos, topics, key terms and questions. Edits save as you type, and the lines you add show without a transcript source. Once you've edited them, **Rewrite class notes** or recording more of the same class asks first: it keeps the lines you added and replaces your changes to Gemini's lines.
- How notes are written is up to you: [`prompts/class-notes.md`](prompts/class-notes.md) is a plain Markdown guide Gemini follows, covering what to leave out, how bullets read, when a point is flagged **Exam** and what goes in each part. Edit it and push (Vercel redeploys), and the next notes, or **Rewrite class notes** in a note's ⋯ menu, follow the new version. Whatever it says, every line still needs a transcript source.
- An untitled note names itself from what's on it: its class notes once they're written, or your own notes once you've typed a few lines. A title you type is never replaced; clear it and Pace picks one again.
- Audio is cut into one-minute 16 kHz WAV chunks; each is uploaded and transcribed by Gemini while the class is still going, so a long lecture never hits upload limits and a dropped connection only retries that minute.
- The audio itself stays in your browser (IndexedDB) for playback; only the transcript and notes are saved to your Supabase database.
- Without `GEMINI_API_KEY` (or when Gemini can't transcribe a minute) the live captions become the transcript, each line at the time it was said, and the strongest sentences are picked as notes, each still linked to its source; titles come from the first line of your notes or the terms the class used most. You can also paste a transcript.

![Class notes](docs/class-notes.png)

## Career agent setup

Open **Internships → Profile & Scout settings** and fill in your program, skills, where you'd go and paste your resume as text. The Scout, fit scores, plans and cover letters all use it. Add any company whose careers page you want checked daily.

The Scout runs at 10:00 UTC (about 6am in Toronto) from `vercel.json`, before the 8am email, and uses the same `CRON_SECRET`. To run it by hand, use **Search now** on the Internships page. Without `GEMINI_API_KEY` the tracker, plans and letter templates still work, but the Scout can't search.

## Choosing what Pace tracks

Quercus lists everything in every course, including things you don't need reminders for, like consent forms. Open **Settings** in the sidebar (also linked from the bottom of every reminder email) and tick the courses and assignments you want in your morning email. Unticked ones also drop out of your lists, the Planner, Study, Today and Performance, and nothing changes on Quercus. Each assignment page also has a **Track this assignment** checkbox.

## Design

The interface borrows from the Arc browser: a translucent sidebar on a soft gradient frame, the main content on a floating rounded panel, courses as coloured **Spaces**, pinned tiles for each agent, and a ⌘K command bar. It works in light and dark mode and on phones.

## Tech stack

- **Next.js 15** (App Router, React 19, TypeScript) on **Vercel**, with Vercel Cron for the 8am email
- **Google Gemini API** (`gemini-flash-latest`, free tier) over REST: structured JSON output and function calling
- **Canvas LMS REST API** for Quercus assignments, instructions, submissions and grades
- **Supabase** (Postgres) as the database, through its REST API (or Redis): notes, progress, steps, mastery, settings and an AI answer cache
- **Resend** for email, `sanitize-html` for instructor HTML
- **Tiptap** for the notes editor (Markdown in and out), **ONNX Runtime Web** with **Moonshine** and **Silero VAD** for live captions on the device

```
Quercus ─▶ canvas.ts ─▶ planner.ts (scheduler, burnout signals) ─▶ Today · Planner · email
                │              ▲
                ▼              │ steps
        agents/* ─▶ Gemini ────┘        lectures.ts · class-notes.ts (notes, class recordings) ─▶ Study
   router · planner · performance · ai.ts (assignment coach)
```

## Setup

1. **Quercus token**: Quercus → Account → Settings → *+ New access token*.
2. **Gemini key** (free, no billing needed): [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
3. **Resend**: sign up with the address you want reminders at and create an API key.
4. **Supabase** (the database; the Free plan needs no card):
   1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard) and create a project on the Free plan. Any name and database password will do (Pace doesn't use the password). Pick the region closest to you.
   2. When the project is ready, open **SQL Editor**, paste in all of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. It creates the one table Pace saves to, `pace`, and lets only your server open it.
   3. Click **Connect** at the top of the project and copy the project URL. It looks like `https://abcdefghijklmnopqrst.supabase.co`.
   4. Open **Project Settings → API Keys** and copy a **secret key** (it starts with `sb_secret_`). If you only see the older `anon` and `service_role` keys, click *Create new API keys* first. Keep it private: it can read and change everything in the project.

   Everything Pace saves is in **Table Editor → pace**, one row per item. Free projects pause after a week without use; if the banner says so, open the project in Supabase and click *Resume project*.
5. **Vercel**: import this repo. Vercel's disk is read-only, so until Supabase is connected nothing can be saved, and every page shows a banner saying what's missing.
6. **Environment variables** (tick Production): `CANVAS_TOKEN`, `GEMINI_API_KEY`, `SUPABASE_URL` (the project URL), `SUPABASE_SECRET_KEY` (the secret key), `APP_PASSWORD`, `RESEND_API_KEY`, `REMINDER_TO`, `CRON_SECRET`, `APP_URL`. Optional: `GEMINI_MODEL` (default `gemini-flash-latest`), `REMINDER_FROM`, `CANVAS_BASE_URL` (any Canvas school).
7. Redeploy.

Prefer Redis? Leave out the two Supabase variables and connect a free **Upstash for Redis** database from the project's *Storage* tab in Vercel. Pace looks for `KV_REST_API_URL`/`KV_REST_API_TOKEN` (with or without a custom prefix), `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`, or a plain `redis://` URL such as `REDIS_URL`.

## Local development

```
npm install
npm run dev
```

Without `CANVAS_TOKEN` it shows sample courses with grades; without Supabase or Redis it saves to `.data/` (locally only); without `GEMINI_API_KEY` the agents use their rule-based fallbacks. To use your Supabase project locally too, put `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in a `.env.local` file (git ignores it).

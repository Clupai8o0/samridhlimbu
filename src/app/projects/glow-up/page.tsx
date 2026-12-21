import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Shot } from '@/components/case-study/shot'
import { CodePre } from '@/components/code-pre'

const DESCRIPTION =
  'Glow Up was a co-op health tracker for a household, built to be logged by chatting with Claude or ChatGPT. Built from November 2026 with a daily checklist, a native Android app and an iPhone shell, then archived in December 2026 when a Grok bot took over the logging.'

export const metadata: Metadata = {
  title: 'Glow Up · a co-op health tracker you log to by chatting',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/glow-up' },
  openGraph: {
    type: 'article',
    url: '/projects/glow-up',
    title: 'Glow Up · a co-op health tracker you log to by chatting · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/glow-up/hero.webp', width: 2880, height: 1800, alt: 'The Glow Up Today screen: Level 7, 12 days in a row, a painted valley trail, and Dinner as the next task' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Glow Up · a co-op health tracker you log to by chatting · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/glow-up/hero.webp', alt: 'The Glow Up Today screen: Level 7, 12 days in a row, a painted valley trail, and Dinner as the next task' }],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const REPO = 'https://github.com/Clupai8o0/glow-up'

const METRICS = [
  { k: 'JavaScript tests', v: '298' },
  { k: 'Android unit tests', v: '18' },
  { k: 'database migrations', v: '6' },
]

const STATUS: [string, string][] = [
  ['Deployed', 'glowup.clupai.com ran the 2 Nov build to the end: the sign-in and consent screens and one test tool (ping)'],
  ['On my phone', 'the checklist and the native Android app, talking to a server on my Mac'],
  ['Branch only', 'the links from Tempo and nomnom, and the Painted Valley design'],
  ['Never', 'a real Claude or ChatGPT chat connected to the deployed server'],
]

const SHAPE: [string, string][] = [
  ['packages/core', 'every rule and schema, written once with zod'],
  ['packages/api', 'REST + OpenAPI 3.1 and the MCP server, both thin'],
  ['packages/auth', 'Better Auth: Google, email link, OAuth for the chats and the app'],
  ['packages/db', 'Drizzle schema and migrations on Neon Postgres'],
  ['apps/web', 'Next.js on Vercel (Sydney): sign-in, consent, the API; the checklist pages only ran locally'],
  ['apps/android', 'native Kotlin + Jetpack Compose on the REST API'],
  ['apps/ios', 'a Swift app that shows the checklist pages in a web view'],
]

const MAY: [string, string][] = [
  ['May', 'read my checklist for today, and tick or untick my own items'],
  ['May', 'add, edit or remove items on my own list'],
  ['May', 'read household progress: each member’s daily score and the together streak'],
  ['May not', 'tick someone else’s item, even in the same household'],
  ['May not', 'see another member’s weight or food: household progress has no such numbers'],
  ['May not', 'log a meal: food was meant to arrive from nomnom, so log_meal left the chat’s tool list'],
  ['May not', 'reach another household: the sign-in token decides which one'],
]

const CALL = `→ tools/call log_meal
{
  "member": "6650110e-…",
  "time": "2026-11-09T19:10:00+11:00",
  "description": "Salmon, rice, greens",
  "kcal_estimate": 610,
  "protein_estimate": 42,
  "source": "claude"
}
← saved
{
  "time": "2026-11-09T08:10:00.000Z",
  "id": "cd31b8f9-…",
  "event_id": "b343fea2-…",
  "recorded_at": "2026-11-09T17:36:46.602Z"
}

→ tools/call log_meal { …, "photo": "data:image/jpeg;base64,…" }
← isError: Invalid arguments for tool log_meal: Unrecognized key: "photo"

→ any call without a token
← 401`

const LEARNINGS = [
  ['Screens came before anyone used it', 'In the first fortnight I made four screen concepts, the Painted Valley design, an animal-character experiment and a logo. None of it was wired to the API. On 14 Nov I cut Glow Up down to a checklist and a progress page, which is what I needed on day one.'],
  ['The last step to live was the one I kept skipping', 'The deployed server needed a Google sign-in key, an email sender and four database migrations. Every handoff from mid-November listed that setup as next, and every session built something else instead, like phone apps. So the checklist only ever ran on my Mac and my phone.'],
  ['Chat platforms change under you', 'The brief planned a custom GPT as the ChatGPT door. OpenAI then said custom GPTs retire on 11 December 2026, so that door had to move to MCP. The server already spoke MCP for Claude, so one server could serve both chats.'],
  ['Splitting one log across three apps multiplied the plumbing', 'In the checklist version, food moved to nomnom and workouts to Tempo, each pushing into Glow Up. That took one-time link codes, long-lived tokens for each link, an outbox and delete markers across three codebases. Tempo’s half never merged, and nomnom was retired first.'],
  ['A custom link proves nothing about which app opened it', 'The Android app signed in through a link only it was meant to receive, but another app can claim the same link. So the server asked for consent on every sign-in and refused silent ones. An AI review then found a way round the forced consent by posting the form directly, which I closed before the app went on my phone.'],
]

const DECISIONS = [
  ['one schema for every door', 'writing REST and MCP separately', 'Each tool’s input is a zod schema in packages/core. The REST route, the OpenAPI file and the MCP tool all read it, and a contract test logs a meal through REST and reads the same meal back through MCP.'],
  ['the chat signs in as the household', 'one login per person', 'The first household was two people who shared one ChatGPT account. So the OAuth token belongs to the household, and the chat is told to ask who is speaking before it logs anything.'],
  ['an event for every write', 'just saving the row', 'A meal and its event go into the database in one statement, so both save or neither does. The event records who, which household, what and from where (Claude, ChatGPT or the web). Streaks and scores are worked out from what was logged, not stored.'],
  ['text and a guess', 'keeping meal photos', 'A chat can read a photo, but Glow Up only stores the text and the estimate. The schema rejects unknown fields, so a photo cannot slip in.'],
  ['the source app pushes', 'Glow Up pulling from Tempo and nomnom', 'Each source app was to write an outbox row in the same transaction as the workout or meal, then send it after saving. Glow Up stored entries by their outside ID and ignored older copies, so a resend would do no harm and an entry would wait in the outbox while Glow Up was down. Neither source app shipped its half.'],
  ['a native Android app', 'a web wrapper', 'The first Android app wrapped the web pages. Against my local server it opened as a browser tab, not a full-screen app. The native app uses the same REST API, with OAuth and PKCE (a one-time proof that stops a stolen sign-in code being used) and tokens kept under an Android Keystore key.'],
]

const TIMELINE = [
  { date: '1 Nov 2026', title: 'Brief and plan', body: 'Brief, phased plan and decision log, then four design concepts for the main screen (Lit Windows, Fridge Door, Day Receipt, Sunrise).' },
  { date: '2 Nov 2026', title: 'Scaffold, database and sign-in', body: 'Monorepo, Neon Postgres in Sydney, Better Auth with an OAuth server for the chats, and a ping tool. This is the build that stayed live on glowup.clupai.com.' },
  { date: '2 Nov 2026', title: 'First logging tools', body: 'Meals, then weights and workouts, on REST and MCP, with CI. Meals ran on a separate preview deploy.' },
  { date: '2–5 Nov 2026', title: 'Painted Valley and a logo', body: 'The design picked on 2 Nov, built as a phone preview with an Android shell. A logo followed on 5 Nov: a valley with a glowing sun.' },
  { date: '14 Nov 2026', title: 'Cut to a checklist', body: 'Game, themes, coach and groceries were put on hold. Glow Up became a daily checklist and a progress page, with food and workouts to be pushed in from nomnom and Tempo.' },
  { date: '28 Nov 2026', title: 'On both phones', body: 'Thin apps around the checklist pages for iPhone and Android, pointed at a server on my Mac. Android signed in and showed the checklist; the iPhone app was installed, but its sign-in was never tried end to end.' },
  { date: '3 Dec 2026', title: 'A native Android app', body: 'Kotlin and Jetpack Compose in place of the web wrapper, reviewed by three AI models and installed on my phone.' },
  { date: '22 Dec 2026', title: 'Archived', body: 'A Grok bot now does the logging by chat, so I stopped building Glow Up. The code is public with my session notes and personal data taken out.', current: true },
]

const STACK: [string, string[]][] = [
  ['Frontend', ['Next.js 16', 'React 19', 'TypeScript', 'Kotlin + Jetpack Compose', 'Swift (web view shell)']],
  ['Backend', ['Better Auth 1.7 + OAuth provider', 'MCP TypeScript SDK + mcp-handler', 'zod 4', 'OpenAPI 3.1', 'Drizzle ORM']],
  ['Infra', ['Neon Postgres', 'Vercel (syd1)', 'pnpm', 'Turborepo', 'Vitest', 'PGlite in tests']],
]

export default function GlowUpPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/glow-up
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>Glow Up</h1>
            <span className="pill" style={{ fontFamily: MONO }}>nov 2026 · archived</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 14px' }}>
            A co-op health tracker for a household. You would tell Claude or ChatGPT what you ate, weighed or did, tick a shared daily checklist, and see your progress next to each other’s. Nobody played against anyone.
          </p>
          <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: 0 }}>
            Archived in December 2026. The code is on <a href={REPO} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>GitHub</a> as one snapshot, with my session notes and personal data removed.
          </p>
        </div>

        {/* Hero shot */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/glow-up/hero.webp"
            alt="The Glow Up Today screen: Level 7, 8 points to the ridge, 12 days in a row, a painted valley trail, Player 2 on the walking pad next, and Dinner as the next task with water, evening pills and tea together below"
            width={2880}
            height={1800}
            caption="Today, in the Painted Valley design. Every screen here is the phone preview running locally with a made-up sample household (Player 1 and Player 2). It was never connected to the API."
            priority
          />
        </div>

        {/* Metrics */}
        <div data-reveal className="cs-metrics" style={{ marginBottom: 40 }}>
          {METRICS.map((m) => (
            <div key={m.k} style={{ padding: '14px 16px 14px 0' }}>
              <div data-count style={{ fontFamily: DISPLAY, fontSize: 'var(--text-lg)', color: 'var(--accent)', fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{m.v}</div>
              <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1.4 }}>{m.k}</div>
            </div>
          ))}
        </div>

        {/* Status */}
        <div className="section-label" style={{ fontFamily: MONO }}>Where it ended</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 40 }}>
          {STATUS.map(([where, what]) => (
            <div key={where} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
              <span style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: where === 'Deployed' ? GREEN : 'var(--muted)', width: 88, flexShrink: 0 }}>{where}</span>
              <span style={{ fontFamily: SANS, fontSize: 'var(--text-sm)', color: 'var(--fg-dim)', lineHeight: 1.55 }}>{what}</span>
            </div>
          ))}
        </div>

        {/* Problem */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>The problem</div>
          <p style={{ ...PROSE, margin: 0 }}>
            The bet in the brief: tracking apps are a chore and get dropped, while sending a chat message is easy, and logging next to someone else may keep you at it. So Glow Up put the logging in a chat you already use, and the shared progress in a small app.
          </p>
        </div>

        {/* Why it stopped */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>Why it stopped</div>
          <p style={{ ...PROSE, margin: 0 }}>
            A Grok bot now does my logging by chat, which was the part Glow Up existed for. The goal underneath it, keeping up healthy habits, moved to Force, an app for one person built around sentences like “I am someone who trains when I don’t feel like it”. Glow Up was built around a shared household, and that is no longer the plan.
          </p>
        </div>

        {/* How it works */}
        <div className="section-label" style={{ fontFamily: MONO }}>How the chat drove it</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          MCP (Model Context Protocol) is a standard way for a chat assistant like Claude to call tools on another service. Claude was meant to connect to Glow Up as a custom connector over MCP: the first time, you sign in and approve it for your household. By the end, the tools were a daily checklist: what is due today, tick an item, and read progress. ChatGPT was to get the same tools over MCP, and the phone apps used a REST API built on the same functions.
        </p>
        <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 2, padding: '14px 16px', marginBottom: 24, lineHeight: 1.8 }}>
          {SHAPE.map(([part, desc]) => (
            <div key={part} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16 }}>
              <span style={{ color: 'var(--accent)', width: 120, flexShrink: 0 }}>{part}</span>
              <span style={{ color: 'var(--muted)', flex: '1 1 200px' }}>{desc}</span>
            </div>
          ))}
        </div>
        <p style={{ ...PROSE, margin: '0 0 12px' }}>
          What the chat could and could not do, in the final version:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 24 }}>
          {MAY.map(([verdict, what]) => (
            <div key={what} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
              <span style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: verdict === 'May' ? GREEN : 'var(--muted)', width: 88, flexShrink: 0 }}>{verdict}</span>
              <span style={{ fontFamily: SANS, fontSize: 'var(--text-sm)', color: 'var(--fg-dim)', lineHeight: 1.55 }}>{what}</span>
            </div>
          ))}
        </div>
        <p style={{ ...PROSE, margin: '0 0 12px' }}>
          Below are calls written by hand to the MCP server on the November backend branch, before log_meal left the chat’s list. They were signed in through the real OAuth flow, on a throwaway in-memory Postgres. Replies are trimmed. No model was involved, so there is no chat reply to show.
        </p>
        <CodePre code={CALL} lang="json" />
        <div style={{ marginBottom: 40 }} />

        {/* Clip */}
        <div data-reveal style={{ maxWidth: 360, margin: '0 auto 40px' }}>
          <div style={{ borderRadius: 2, overflow: 'hidden', background: 'var(--bg-2)' }}>
            <video
              src="/projects/glow-up/demo.mp4"
              poster="/projects/glow-up/demo-poster.webp"
              controls
              muted
              playsInline
              preload="metadata"
              aria-label="Logging dinner in the Glow Up phone preview: opening the dinner sheet and picking Salmon, rice, greens fills in about 610 kcal and 42 g protein"
              style={{ width: '100%', height: 'auto', aspectRatio: '390 / 844', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: 8 }}>Picking dinner in the phone preview. The numbers are a fixed sample estimate, not a model.</div>
        </div>

        {/* Learnings */}
        <div className="section-label" style={{ fontFamily: MONO }}>What I learned</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
          {LEARNINGS.map(([title, note]) => (
            <div key={title}>
              <div style={{ fontFamily: SANS, fontSize: 15, fontWeight: 600, color: 'var(--fg)', marginBottom: 6 }}>{title}</div>
              <div style={{ ...PROSE }}>{note}</div>
            </div>
          ))}
        </div>

        {/* Upgrades */}
        <div className="section-label" style={{ fontFamily: MONO }}>The last upgrades</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>A daily checklist.</span> Each member had a list of items, some ticked by hand and some ticked by themselves when a meal, workout or weight arrived. Progress showed a day score, a streak that an unfinished today never breaks, the last 28 days, and a together streak for days when everyone finished. No ranking.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>An iPhone app.</span> A thin app around the checklist pages. Google refuses sign-in inside an embedded web view, so it was built to sign in through Safari, then hand the session to the app with a single-use token that lasts 60 seconds. That flow was never tried end to end.
        </p>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>A native Android app.</span> Today, Progress and Settings in Kotlin and Jetpack Compose, on the REST API. Codex, Grok and Gemini reviewed it, and more than 20 of the problems they found were fixed before it went on my phone.
        </p>

        {/* Key decisions */}
        <div className="section-label" style={{ fontFamily: MONO }}>Key technical decisions</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
          {DECISIONS.map(([a, b, note]) => (
            <div key={a}>
              <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', marginBottom: 6, lineHeight: 1.5 }}>
                <span style={{ color: GREEN }}>{a}</span>
                <span style={{ color: 'var(--muted)' }}> over </span>
                <span style={{ color: 'var(--muted)', textDecoration: 'line-through' }}>{b}</span>
              </div>
              <div style={{ ...PROSE }}>{note}</div>
            </div>
          ))}
        </div>

        {/* Phone shots */}
        <div data-reveal style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 40 }}>
          <Shot
            src="/projects/glow-up/log.webp"
            alt="The log sheet: What was dinner?, a text field that says Say it how you'd text it, three recent meals, and Read a photo, read once, never kept"
            width={1170}
            height={2532}
            caption="Logging a meal: type it like a text, or pick a recent one."
            variant="mobile"
          />
          <Shot
            src="/projects/glow-up/shop.webp"
            alt="The Shop tab: 7 to buy, about $59.40, grouped into meat and fish, fridge, fruit and veg, and pantry, with a price on each item"
            width={1170}
            height={2532}
            caption="The shared shopping list, with sample prices."
            variant="mobile"
          />
          <Shot
            src="/projects/glow-up/reward.webp"
            alt="The Level 8 reward: You reached the coast, a painted coast at sunrise, and a card that says From you and Player 2, 12 days in a row, with a Send it button"
            width={1170}
            height={2532}
            caption="The Level 8 reward. Levels only ever existed in this preview."
            variant="mobile"
          />
        </div>

        {/* Timeline */}
        <div className="section-label" style={{ fontFamily: MONO }}>Timeline</div>
        <div style={{ marginBottom: 40 }}>
          {TIMELINE.map((e, i) => (
            <div key={i} style={{ position: 'relative', marginLeft: 5, paddingLeft: 22, paddingBottom: i === TIMELINE.length - 1 ? 0 : 20 }}>
              <div data-timeline-dot style={{ position: 'absolute', left: -6, top: 4, width: 11, height: 11, borderRadius: 6, background: e.current ? 'var(--accent)' : 'var(--bg)', border: `1.5px solid ${e.current ? 'var(--accent)' : 'var(--muted-2)'}` }} />
              <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{e.date}</div>
              <div style={{ fontFamily: SANS, fontSize: 15, fontWeight: 600, color: 'var(--fg)', marginBottom: 4 }}>{e.title}</div>
              <div style={{ fontFamily: SANS, fontSize: 'var(--text-sm)', color: 'var(--muted)', lineHeight: 1.6, maxWidth: 560 }}>{e.body}</div>
            </div>
          ))}
        </div>

        {/* Stack */}
        <div className="section-label" style={{ fontFamily: MONO }}>Stack</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 40 }}>
          {STACK.map(([label, items]) => (
            <div key={label} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
              <span style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', width: 80, flexShrink: 0 }}>{label}</span>
              <span style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--fg-dim)', lineHeight: 1.6 }}>{items.join(' · ')}</span>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div style={{ display: 'flex', gap: 8, paddingTop: 20, flexWrap: 'wrap' }}>
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}>github ↗</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

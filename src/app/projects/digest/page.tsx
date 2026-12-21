import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Shot } from '@/components/case-study/shot'
import { CodePre } from '@/components/code-pre'

const DESCRIPTION =
  'Digest is one list where all your AI bots bring the things that need you. Bots post over MCP, you answer in the web, Mac, iPhone or Android app, and the answer goes back to the bot that asked. Digest never acts itself. Built in three weeks of December 2026; sign-ups opened on 21 December.'

export const metadata: Metadata = {
  title: 'Digest · one inbox for your AI bots',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/digest' },
  openGraph: {
    type: 'article',
    url: '/projects/digest',
    title: 'Digest · one inbox for your AI bots · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/digest/list.webp', width: 1800, height: 1163, alt: 'The Digest Mac app: seven items that need an answer on the left, and a reply draft from the Inbox bot open on the right with Approve send, Discard and Edit draft buttons' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Digest · one inbox for your AI bots · Samridh Limbu',
    description: DESCRIPTION,
    images: ['/projects/digest/list.webp'],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const METRICS = [
  { k: 'server tests', v: '1,553' },
  { k: 'MCP tools for bots', v: '13' },
  { k: 'apps on one server', v: '4' },
]

// Posted through the post_item tool. Checked with validate_item() from the live server code.
const ITEM = `{
  "id": "photo-storage-renewal",
  "type": "renewal",
  "title": "Photo storage renews at $14.99",
  "summary": "You last opened it 4 months ago. Keep it?",
  "needs_me": true,
  "actions": ["Cancel it", "Keep it"],
  "due_at": "2026-12-02T09:00:00+11:00",
  "area": "Money"
}`

// The same item with one made-up key, run through the same validator.
const ITEM_ERROR = `Unknown keys: priority. Allowed keys: actions, area, ask_again, bot, content,
due_at, end_at, id, media, needs_me, org, payload, person, source, source_url,
start_at, status, summary, tags, title, type.`

const DECISIONS = [
  ['Digest never acts', 'an inbox that does the task', 'When you tap Cancel it, Digest does not cancel anything. The answer becomes an outbox entry for the bot that asked. That bot reads it, does the real step with its own access, and marks it done. Digest holds no keys to your email, calendar or bank.'],
  ['one MCP server', 'a plugin per AI', 'Bots connect over MCP (Model Context Protocol), so any AI that supports it can post: Claude Code, Codex, Grok, Hermes, OpenClaw. The server has 13 tools, and each tool\'s description is written for the model that reads it.'],
  ['a strict item format', 'free-form messages', 'Every item has an id, a type and a title, plus a fixed list of optional fields. Unknown fields are refused, and the error lists the allowed ones, so a bot can fix its own mistake on the next try. Bodies are capped at 32 KB, and media links must be https.'],
  ['a wake call after each answer', 'bots polling all day', 'A bot can give Digest a private webhook. Once your answer is saved, the server calls it so the bot can start straight away. Wake hosts come from an allowlist, and each bot has its own key.'],
  ['native apps', 'one wrapped web page', 'The first phone build was a Capacitor shell around the web app. A week later I started native ones: SwiftUI for iPhone and Kotlin with Jetpack Compose for Android. The Mac app followed on 20 December and shares the iPhone app\'s Swift package. The web app stays for everything else.'],
  ['SQLite on a laptop, Postgres in production', 'one database everywhere', 'Running locally needs no services at all. Production on Vercel uses Postgres, with the same write rules, and the test suite runs against both.'],
]

const TIMELINE = [
  { date: '30 Nov 2026', title: 'Design directions', body: 'HTML mockups of several ways to read the same list: triage, a dashboard, a swipe deck, a daily digest, filled with real items from my own bots.' },
  { date: '1–2 Dec 2026', title: 'Spec and MCP server', body: 'A written spec, then the Python server: bots post items, read answers, and send a profile with their name, colour and icon.' },
  { date: '4–8 Dec 2026', title: 'Agents, sign-in and native phones', body: 'One AI can now own many bots. Email sign-in with a code. The native iPhone and Android apps started from a shared contract.' },
  { date: '17 Dec 2026', title: 'Pictures and links', body: 'Items can carry up to six images, videos or links, and later richer blocks like tables, quotes and code.' },
  { date: '20 Dec 2026', title: 'The calm redesign', body: 'I removed the chat screens, and the apps settled on three places: the list, Focus (one item at a time) and Sent. The native Mac app started the same day.' },
  { date: '21 Dec 2026', title: 'Sign-ups open', body: 'Accounts opened to anyone, capped at 200 for now, with Google and Apple sign-in turned on. The public website and an admin console went live the same day.', current: true },
]

const STACK: [string, string[]][] = [
  ['Server', ['Python 3.12', 'MCP Python SDK (FastMCP)', 'Starlette', 'SQLite', 'PostgreSQL (Neon)', 'Vercel', 'pytest']],
  ['Apple', ['SwiftUI', 'Swift package shared by iPhone and Mac', 'XcodeGen']],
  ['Android', ['Kotlin', 'Jetpack Compose', 'Robolectric']],
  ['Web', ['HTML, CSS and plain JavaScript', 'Resend (sign-in email)']],
]

export default function DigestPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/digest
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>Digest</h1>
            <span className="pill" style={{ fontFamily: MONO }}>live · dec 2026</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 14px' }}>
            One list where all your AI bots bring the things that need you. A bot posts a question, you tap an answer, and the answer goes back to the bot that asked, which does the work. I built it in three weeks of December 2026.
          </p>
          <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: 0 }}>
            Live at <a href="https://digest.clupai.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>digest.clupai.com</a>: the website, the web app and the server. Android 0.4 can be downloaded there. The Mac and iPhone apps run as test builds and are not out yet.
          </p>
        </div>

        {/* Hero */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/digest/list.webp"
            alt="The Digest Mac app: a filter row of bots (Weekend, Errands, Inbox, Job, Money, Site), seven items that need an answer on the left, and a reply draft from the Inbox bot open on the right with Approve send, Discard and Edit draft buttons"
            width={1800}
            height={1163}
            caption="The Mac app. Each bot has its own colour and icon, and each item carries the answers that bot can act on. All screens here come from the real apps running their built-in sample data, not a real account."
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

        {/* Context */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>Context</div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            I run nine AI bots of my own, for things like email, jobs, money and shopping. Digest started as a way to answer all of them from one list.
          </p>
          <p style={{ ...PROSE, margin: 0 }}>
            Every question lands in one list, with what needs me now at the top. The bots stay in charge of doing things. Digest only records what they asked and what I said.
          </p>
        </div>

        {/* How a bot posts */}
        <div className="section-label" style={{ fontFamily: MONO }}>How a bot asks</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          A bot calls the <code>post_item</code> tool with something like this. The server stamps which bot sent it, so a bot can never post as another one.
        </p>
        <div style={{ marginBottom: 14 }}>
          <CodePre code={ITEM} lang="json" />
        </div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Add one field the format does not know, and the server refuses it with the list of fields it does know:
        </p>
        <div style={{ marginBottom: 14 }}>
          <CodePre code={ITEM_ERROR} />
        </div>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          I checked both examples against the live server&apos;s own validator. When I tap Cancel it, the bot finds that answer with <code>read_outbox</code>, cancels the plan itself, and calls <code>ack</code>. If the bot later changes its question, older answers to it are flagged so the bot does not act on them.
        </p>

        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/digest/job.webp"
            alt="The Digest Mac app with a job item open: Junior designer at Harbour Studio, Melbourne, closing Thursday 3 December, A$78,000, hybrid, with answers Apply for me, Save for later, Move, Something else and Not for me"
            width={1800}
            height={1163}
            caption="A job item from the Job bot. Its fields come from the item's payload, and the answers are the ones the bot offered. J and K move through the list, A picks the first answer."
          />
        </div>

        {/* Connecting an AI */}
        <div className="section-label" style={{ fontFamily: MONO }}>Connecting your AI</div>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          Sign-up ends with picking which AI runs your bots. Each choice shows the steps for that tool, from one command for Claude Code to a few lines of settings for Codex. Once the AI connects, it makes a bot for each area you picked.
        </p>
        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/digest/pick-ai.webp"
            alt="The last step of Digest's iPhone sign-up, titled Which AI runs them?, listing Claude Code, Codex, Grok Bot, Grok Build, Hermes, OpenClaw and Another AI (anything that supports MCP)"
            width={1170}
            height={2544}
            caption="The last sign-up step in the iPhone test build, on the simulator."
            variant="mobile"
          />
        </div>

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

        {/* How it was built */}
        <div className="section-label" style={{ fontFamily: MONO }}>How it was built</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          I designed Digest and wrote the specs and contracts each piece had to meet. Much of the code was written by AI coding models working to those contracts, through my <Link href="/projects/cstack" style={{ color: 'var(--accent)' }}>cstack</Link> setup, and every change was reviewed by at least one other model and by me before it went live. Bot tokens are 32 random bytes, and the database stores only their SHA-256 hashes.
        </p>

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
          <a href="https://digest.clupai.com" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}>digest.clupai.com ↗</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

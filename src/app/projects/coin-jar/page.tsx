import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Shot } from '@/components/case-study/shot'

const DESCRIPTION =
  'Coin Jar was my own tracker for upcoming costs, budget and savings pots. Claude read it through an MCP connector, and native Android and iPhone apps showed it. Built in November 2026, archived in December 2026 when a Grok bot took over the job.'

const HERO_ALT = 'Three Coin Jar iPhone screens on sample data: Now, with $625 due in the next 30 days and the next three payments; Spent, with six months of stacked bars and spending by category; and Savings pots, with an emergency fund and a holiday pot and their progress bars'

export const metadata: Metadata = {
  title: 'Coin Jar · upcoming costs, budget and pots, read by Claude',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/coin-jar' },
  openGraph: {
    type: 'article',
    url: '/projects/coin-jar',
    title: 'Coin Jar · upcoming costs, budget and pots, read by Claude · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/coin-jar/hero.webp', width: 2880, height: 1800, alt: HERO_ALT }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Coin Jar · upcoming costs, budget and pots, read by Claude · Samridh Limbu',
    description: DESCRIPTION,
    images: ['/projects/coin-jar/hero.webp'],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const METRICS = [
  { k: 'server tests', v: '650' },
  { k: 'iPhone app tests', v: '93' },
  { k: 'days to store-ready code', v: '26' },
]

const RULES = [
  ['Read-only to the outside world.', 'Coin Jar never moved money. Nothing in it could open a pay, transfer or cancel page, and the Claude connector could only read.'],
  ['No inbox access.', 'My real inboxes stayed closed. Later I allowed one bills-only mailbox that filters forwarded billing emails into, and only that mailbox was read.'],
  ['Imports are untrusted.', 'A bank CSV was parsed, its rows kept and the file deleted. A bill email could only fill fixed fields, and its links were never followed.'],
  ['Every request is mine, and logged.', 'Each call had to carry my session or my token, and every access went into a log.'],
]

const LEARNINGS = [
  ['A library\'s auth check can turn an outage into a logout', 'The MCP library\'s token check answered 401 when the database was down. Claude reads 401 as "your token is dead" and throws its tokens away, so a short outage would have meant reconnecting by hand. I wrote my own check that answers 503 for an outage and 401 only for a bad token.'],
  ['No transactions means you design the order of writes', 'The serverless Postgres driver I used has no transactions. So the order of writes became the safety: a sign-in or Claude call stops if its log row can\'t be written, and after every token refresh the server checks the old token was really used up, or it withdraws the new ones.'],
  ['Imported data should only make drafts', 'A bank charge that looked like a subscription, or a date that moved, became a draft in "Review additions". Drafts counted for nothing until I confirmed them. Each upcoming date showed whether it was confirmed by a source or only expected from the last charge.'],
  ['Sample data copied from real life is real data', 'The first sample data was modelled on my own budget, so its screenshots showed my real savings targets. I found that while making this code public. The release apps now refuse to build if test data slips in, and the screens on this page come from the iPhone app\'s made-up test data.'],
  ['The work that mattered was the small part', 'The Claude connector and budget were live for me from the second day, and they were what I used. Most of the hours went into the store release: a second app, plans, an admin area and billing. That code was finished and reviewed, but never deployed.'],
]

const DECISIONS = [
  ['one Next.js app on Vercel and Neon', 'a local server on my Mac', 'I wanted it online, not tied to my laptop. It used the same stack as my Glow Up project, so there was one set of login and token code to secure.'],
  ['opaque tokens stored as hashes', 'JWTs', 'Tokens could be revoked at once. Access tokens lasted an hour and refresh tokens 30 days, and reusing a refresh token killed the whole chain.'],
  ['drafts I confirm', 'imports that apply themselves', 'Nothing from a bank file, a bill email or Claude changed a total until I said yes. "Confirm N ready" skipped anything that needed a check and could be undone once.'],
  ['Plus by invitation in 1.0', 'in-app purchases', 'The Android app had no Gradle build, so adding Google Play Billing meant about a week more. 1.0 gave Plus to people I picked in the admin, and the billing webhook waited for 1.1.'],
]

const TIMELINE = [
  { date: '1 Nov 2026', title: 'The problem', body: 'Subscriptions spread across accounts and cards, and two Claude plans that switch between Pro and Ultra kept moving their billing dates. Nothing showed what was due and whether the account would cover it.' },
  { date: '2 Nov 2026', title: 'Live for me', body: 'Google login locked to my email, the Claude connector over OAuth, budgets, observed balances and read-only bank CSV imports, all live on the same day. A native Android preview on sample data followed.' },
  { date: '3 to 4 Nov 2026', title: 'Design and drafts', body: 'I picked the look from a gallery of 62 design options. Bank charges were matched to subscriptions as drafts, and the phone app signed in and read the live server.' },
  { date: '6 Nov 2026', title: 'Room for others', body: 'Dark mode, a new calendar and flexible setup in the app. The server opened to people I invite, while bank connections stayed mine only.' },
  { date: '26 Nov 2026', title: 'The store release', body: 'An iPhone app, a store-ready Android app, plans, an admin area and server hardening, all merged and reviewed. Not deployed.' },
  { date: '21 Dec 2026', title: 'Archived', body: 'A Grok bot now does this job, so I stopped building Coin Jar. The code is public with my personal data taken out.', current: true },
]

const STACK: [string, string[]][] = [
  ['Server', ['Next.js (TypeScript)', 'Vercel (Sydney)', 'Neon Postgres', 'Drizzle', 'Better Auth', 'mcp-handler', 'Vitest with PGlite']],
  ['Apps', ['Android (Java)', 'iPhone (SwiftUI)', 'Maestro']],
  ['Billing', ['RevenueCat webhook (built for 1.1)']],
]

export default function CoinJarPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/coin-jar
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>Coin Jar</h1>
            <span className="pill" style={{ fontFamily: MONO }}>nov 2026 · archived</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 14px' }}>
            My own tracker for upcoming costs, budget and savings pots. I asked Claude about it through an MCP connector, and native Android and iPhone apps showed it. It only ever read: it never moved money.
          </p>
          <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: 0 }}>
            Archived in December 2026. The code is on <a href="https://github.com/Clupai8o0/coin-jar" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>GitHub</a> as one snapshot, with my personal data removed.
          </p>
        </div>

        {/* Hero */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/coin-jar/hero.webp"
            alt={HERO_ALT}
            width={2880}
            height={1800}
            caption="Now, Spent and Savings pots in the iPhone app. These screens come from the app on a simulator, running on its built-in test data. Alex and every amount here are made up."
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
            My subscriptions were spread across several accounts and cards, and their dates kept moving. Two Claude plans that switch between Pro and Ultra were the worst for it. So I never had one place that said what was coming and whether the right account would cover it.
          </p>
          <p style={{ ...PROSE, margin: 0 }}>
            Coin Jar was that place. I told Claude about spending as it happened, uploaded bank CSVs, and checked balances on Saturdays. Claude could then answer &ldquo;what&apos;s due this week?&rdquo; or &ldquo;am I on track for this pot?&rdquo; from real numbers instead of guessing.
          </p>
        </div>

        {/* Rules */}
        <div className="section-label" style={{ fontFamily: MONO }}>Four rules in the code</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {RULES.map(([a, b]) => (
            <p key={a} style={{ ...PROSE, margin: 0 }}>
              <span style={{ color: 'var(--fg)', fontWeight: 600 }}>{a}</span> {b}
            </p>
          ))}
        </div>

        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/coin-jar/upcoming.webp"
            alt="The Coin Jar Upcoming screen on sample data: $650 and USD 20 due across 6 payments, grouped by day, with home internet and a music plan tomorrow and cloud tools on Saturday 26 December. Ticks mark the dates confirmed by a source."
            width={900}
            height={1957}
            variant="mobile"
            caption="Upcoming. A tick means a source confirmed the date; no tick means it is expected from the last charge."
          />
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
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>An iPhone app.</span> A SwiftUI app with Google and Apple sign-in, first-run setup, Now, Upcoming, adding a bill, Spent, Pots and deleting your account from inside the app. Its token refresh survives a crash halfway through. 93 tests.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>A store-ready Android app.</span> Every sample-data path came out of the release build, with a check that fails the build if one slips back. It gained real onboarding, account deletion and a signed Play bundle, and 8 Maestro flows drive it end to end.
        </p>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>A server for more than one person.</span> Sign-up by invitation, plans, an admin area for giving people Plus, a waitlist for the AI features, and a billing webhook ready for 1.1. Hardening added rate limits, storage caps, 12-month log retention and CI. The server ended at 650 tests.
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

        {/* How it was built */}
        <div className="section-label" style={{ fontFamily: MONO }}>How it was built</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          I set the rules, the contracts between server and apps, and the build order, and AI coding models wrote much of the code through my <Link href="/projects/cstack" style={{ color: 'var(--accent)' }}>cstack</Link> setup. Every change was reviewed by at least one other model and by me before it merged.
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
          <a href="https://github.com/Clupai8o0/coin-jar" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}>github ↗</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

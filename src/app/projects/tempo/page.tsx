import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Icon } from '@/components/icons'
import { Shot } from '@/components/case-study/shot'

const DESCRIPTION =
  'Tempo is my workout log. In November 2026 I rebuilt it as a native Android app in Kotlin and Jetpack Compose that stores my training on the phone. The August web app and its MCP server for Claude are still live at tempo.clupai.com. The page also covers nomnom, my photo calorie tracker, retired in December 2026.'

const HERO_ALT = 'Three screens of the Tempo Android app: Home with the Lower workout and a Start workout button; Progress saying back squat is up 22.5 kg since October and 10 of the last 12 weeks trained, with weekly volume bars; and a finished 38 minute workout with an 85 kg back squat best, 1 of 3 this week, 15 in a row and a next-time note'

export const metadata: Metadata = {
  title: 'Tempo · native Android workout log',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/tempo' },
  openGraph: {
    type: 'article',
    url: '/projects/tempo',
    title: 'Tempo · native Android workout log · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/tempo/hero.webp', width: 2880, height: 1800, alt: HERO_ALT }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tempo · native Android workout log · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/tempo/hero.webp', alt: HERO_ALT }],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const METRICS = [
  { k: 'Android unit tests passing', v: '358' },
  { k: 'shared rule test cases', v: '1,225' },
  { k: 'moves in the catalogue', v: '873' },
  { k: 'MCP tools, live since August', v: '40' },
]

const SHAPE: [string, string][] = [
  ['apps/android', 'Kotlin and Jetpack Compose. Every screen and 7 themes; data stays on the phone'],
  ['domain/', 'the rules in plain Kotlin: records, weeks, streak, shorthand, suggested sets'],
  ['fixtures/v1', '1,225 JSON test cases taken from the Kotlin rules, for every platform to pass'],
  ['catalog/', '873 moves from the open free-exercise-db, with cues and thumbnails'],
  ['apps/api', 'FastAPI: REST, /mcp and /oauth on api.tempo.clupai.com. Live, unchanged'],
  ['apps/web', 'Next.js on tempo.clupai.com. Live, frozen at the August build'],
  ['apps/ios', 'SwiftUI and SQLite (GRDB). A scaffold so far'],
]

const DECISIONS = [
  ['a native app', 'a web app in the phone browser', 'In November I redesigned Tempo as a clickable web prototype and used it in Chrome on my phone. It worked, but it was still a browser page, so I built the app UI natively in Kotlin and Jetpack Compose and stopped work on the web UI. The FastAPI backend stayed as it was, so the API, the OAuth server and the MCP tools carried over untouched.'],
  ['rules in plain Kotlin', 'logic inside the screens', 'Records, weeks, the streak, the shorthand parser and the suggested sets live in a domain package with no Android code in it. 297 of the 358 unit tests run against it on the laptop, with no phone or emulator, and it is the code the iPhone app will port, test for test.'],
  ['one typed line per exercise', 'a field for every set', 'Typing “85 8-8-7” logs three sets of 85 kg for 8, 8 and 7 reps. The parser also reads “60 3x5”, “70x5x3”, “bw 3x10” and an effort score after @. When it cannot read a line it shows an example instead of guessing.'],
  ['never miss twice', 'a daily streak', 'The streak counts planned training days kept in a row. One miss is allowed, and the app says which day keeps the run going. Only a second miss in a row resets it. Rest days are not on the plan, so they never count against you, and a break of one to four weeks pauses it.'],
  ['one data contract and shared test cases', 'porting the Android data as it was', 'Before any iPhone code I wrote down how every platform stores training: the phone gives each entry its own ID, only what happened (sets, reps, weights) is saved, and records, weeks and streaks are worked out again from that. 1,225 test cases taken from the Kotlin rules hold the expected answers, so the iPhone app, the Android app and the server can all be checked against them.'],
  ['one service layer', 'keeping the old TypeScript MCP server', 'On the server, REST and MCP call the same Python functions. Tests fail if a router or MCP tool touches the database itself, and contract tests check that the main MCP read tools return exactly what their REST endpoints do.'],
]

const TIMELINE = [
  { date: 'Apr–May 2026', title: 'First version', body: 'A TypeScript MCP server on Supabase, so Claude could save my workouts. It is archived in the repo under legacy/.' },
  { date: 'Jul–Aug 2026', title: 'Rebuild and launch', body: 'A FastAPI service with REST, its own OAuth server and MCP, plus a Next.js web app. Live at tempo.clupai.com from 1 August. This is still the live build.' },
  { date: '11–14 Nov 2026', title: 'New design, native app', body: 'A clickable prototype of the new design, and a decision on how rewards should work. After trying it on my phone I chose a native Android app and built it from the prototype in one pass, with coding agents doing much of the typing.' },
  { date: '26–28 Nov 2026', title: 'Towards a release', body: 'Took out the prototype’s placeholder data, fake sign-in and made-up records, and added release signing. Quick entry, voice entry, rest alerts, five kinds of record and the never-miss-twice streak. A plan for one paid tier, sold through the app stores.' },
  { date: '4 Dec 2026', title: 'Effort scores and a new order', body: 'Effort scores after each set and sliding to change a number. The same day I wrote the data contract, decided to build for iPhone first and started the SwiftUI app. The Android app is frozen until the iPhone app, accounts, sync and sharing are done.' },
  { date: '5–8 Dec 2026', title: 'First iPhone run and thumbnails', body: 'The empty SwiftUI app showed its first frame in 368 ms on a real iPhone. Pictogram thumbnails for all 873 catalogue moves, drawn with OpenAI’s image model. A second model checked each one against its move, and the ones it flagged were redrawn.', current: true },
]

const STACK: [string, string[]][] = [
  ['Android', ['Kotlin', 'Jetpack Compose', 'Material 3', 'DataStore', 'kotlinx.serialization', 'JUnit']],
  ['iPhone', ['SwiftUI', 'GRDB (SQLite)', 'in progress']],
  ['Backend', ['FastAPI (Python 3.13)', 'SQLAlchemy 2.0', 'Alembic', 'MCP Python SDK', 'Authlib', 'Google sign-in']],
  ['Web', ['Next.js 16', 'React 19', 'TypeScript']],
  ['Infra', ['Neon Postgres', 'Vercel', 'Turborepo', 'pnpm', 'uv']],
  ['nomnom', ['Expo (React Native)', 'SwiftUI', 'Next.js 16', 'Prisma 7', 'Better Auth', 'Claude Haiku 5.5', 'Neon']],
]

const NOMNOM_VERSIONS: [string, string][] = [
  ['Aug 2026', 'A web app and an MCP connector. Claude named each food and its amount; a USDA table and plain code did the counting'],
  ['Nov 2026', 'Rebuilt as a phone app: Expo for Android, native SwiftUI for iPhone, on a Next.js JSON API. Claude Haiku reads the photo and guesses the calories'],
  ['Dec 2026', 'Each meal split into foods you can edit one at a time. Retired on 21 December'],
]

const NOMNOM_BAKEOFF: [string, string, string][] = [
  ['Haiku 5.5', '37–50%', '$0.25'],
  ['Sonnet 5.5', '33%', '$5.30'],
  ['Opus 5.5', '41%', '$11'],
]

const BAKEOFF_COLUMNS = 'minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr)'

const NOMNOM_LESSONS: [string, string][] = [
  ['Reward logging, never eating', 'XP, levels and the streak came only from logging. The function that works them out is given meal counts and weigh-ins and cannot see a calorie, so a big dinner never cost a streak. Tempo’s rewards treat rest days the same way.'],
  ['Never miss twice', 'Both apps forgive one missed day. In nomnom a missed day marked the streak as at risk, and only a second one in a row broke it.'],
  ['One contract is not enough', 'The server and the Android app shared one set of zod schemas, and the iPhone app copied them by hand in Swift. That copy fell behind: the December food breakdown reached Android, but the iPhone app could only ignore it. Tempo’s 1,225 shared test cases are a stricter version of the same idea.'],
  ['Let the review argue with the request', 'I asked for a confirm-your-email link at sign-up. Reviews by Codex and Gemini showed that a link which only marks an address as confirmed lets someone sign up with my email first, and have it confirmed when a mail scanner opens the link. A confirmed address on the admin list got admin rights. I built a six-digit code typed into the app instead, which only works from the account’s own session.'],
]

const ROW = { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start', justifyContent: 'center', marginBottom: 40 } as const
const CELL = { flex: '0 1 260px', minWidth: 0 } as const

export default function TempoPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/tempo
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>Tempo</h1>
            <span className="pill" style={{ color: GREEN, borderColor: 'rgba(74,222,128,0.3)', fontFamily: MONO }}>● web + MCP live</span>
            <span className="pill" style={{ fontFamily: MONO }}>Android app · local build</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 18px' }}>
            My workout log. I rebuilt it as a native Android app, not released yet. It stores my training on the phone, fills in each set from last time, and logs a whole exercise from one typed line. The web app and its MCP server for Claude have been live since August.
          </p>
          <p style={{ ...PROSE, margin: '0 0 18px' }}>
            Further down is <a href="#nomnom" style={{ color: 'var(--accent)' }}>nomnom</a>, the calorie tracker I built beside it and retired in December 2026.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href="https://tempo.clupai.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontFamily: MONO }}><Icon name="external" size={12} /> tempo.clupai.com</a>
            <a href="https://github.com/Clupai8o0/tempo" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="github" size={12} /> code</a>
          </div>
        </div>

        {/* Hero shot */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/tempo/hero.webp"
            alt={HERO_ALT}
            width={2880}
            height={1800}
            caption="Home, Progress and a finished workout. The phone screens and the clip on this page come from my local Android build on an emulator, with a demo account seeded with ten weeks of made-up training."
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

        {/* Problem */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>The problem</div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            Tempo started because Claude kept losing my training history between chats, so I gave it somewhere to keep it. By August that was a web app and an MCP server, both live. But on my phone it was still a web page.
          </p>
          <p style={{ ...PROSE, margin: 0 }}>
            So I rebuilt it as a real Android app, then worked on making logging fast: the next set already filled in, and a whole exercise on one line.
          </p>
        </div>

        {/* Logging */}
        <div className="section-label" style={{ fontFamily: MONO }}>Logging a workout</div>
        <p style={{ ...PROSE, margin: '0 0 20px' }}>
          Each set starts from what I did last time. Ticking it checks it against my records, and the row names the old best when it beats one. Then the app asks how hard the set was, on the 6 to 10 effort scale lifters use (RPE). After the workout, a short note says what to try next time. It comes from plain rules: more weight if a set moved easily or the session felt easy, the same weights with more rest if it felt hard, and otherwise the same weights and one more rep.
        </p>

        {/* Walkthrough clip: native aspect ratio, never cropped */}
        <div data-reveal style={{ maxWidth: 300, margin: '0 auto 40px' }}>
          <div style={{ borderRadius: 2, overflow: 'hidden', background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
            <video
              src="/projects/tempo/demo.mp4"
              poster="/projects/tempo/demo-poster.webp"
              controls
              muted
              playsInline
              preload="metadata"
              aria-label="Starting the Lower workout in the Android app: the preview, raising the first back squat set to 85 kg for a new best, then typing 85 8-8-7 to log three sets of Romanian deadlift, which is also a new best"
              style={{ width: '100%', height: 'auto', aspectRatio: '720 / 1600', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: 8, textAlign: 'center', lineHeight: 1.5 }}>Start a workout, raise a set to a new best, then log a whole exercise from one line.</div>
        </div>

        <div data-reveal style={ROW}>
          <div style={CELL}>
            <Shot
              src="/projects/tempo/set.webp"
              alt="Back squat sets in a workout: set 1 at 85 kg for 5 with the line 85 kg, your heaviest, was 82.5, a How hard was that? panel with bars from 6 to 10, and sets 2 and 3 filled in at 85 kg for 5"
              width={1080}
              height={1250}
              caption="85 kg beats the old best of 82.5, so the row says so. Then it asks for effort."
              variant="mobile"
            />
          </div>
          <div style={CELL}>
            <Shot
              src="/projects/tempo/quick-entry.webp"
              alt="The Quick entry sheet for Romanian deadlift with 85 8-8-7 typed in, read back as 3 sets: 85 kg x 8, 8, 7, and a Log 3 sets button"
              width={1080}
              height={1500}
              caption="Quick entry reads the line back as three sets before logging them."
              variant="mobile"
            />
          </div>
        </div>

        <div data-reveal style={ROW}>
          <div style={CELL}>
            <Shot
              src="/projects/tempo/preview.webp"
              alt="The Lower workout preview: 4 moves, about 39 minutes, a How long have you got? choice of Full 39 min, 30 min or 20 min, and each move with its plan and last time, such as back squat 3 x 5 at 82.5 kg, last time 82.5 x 5, 5, 5"
              width={1080}
              height={2400}
              caption="Before starting. Picking 30 or 20 minutes drops later moves and trims sets to fit."
              variant="mobile"
            />
          </div>
          <div style={CELL}>
            <Shot
              src="/projects/tempo/library.webp"
              alt="The Library tab: 14 exercises, a search box, filter chips for All, Legs, Back, Chest and Shoulders, and cards for back squat and deadlift with white silhouette drawings"
              width={1080}
              height={2400}
              caption="The 14 moves in the Android app. Six have a silhouette drawing so far."
              variant="mobile"
            />
          </div>
        </div>

        {/* Rewards */}
        <div className="section-label" style={{ fontFamily: MONO }}>Rewards that don&apos;t punish rest</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          I tried points and levels in the first prototype and dropped them, because they reward opening the app rather than training. Tempo has a week goal I set myself, which starts again each Monday, and Progress says how many of the last 12 weeks I trained, which a missed week never wipes. Records name the old best they beat, in five kinds: heaviest weight, estimated max, most reps at a weight, most reps, and longest hold. There are no leaderboards.
        </p>

        {/* How it fits */}
        <div className="section-label" style={{ fontFamily: MONO }}>How it fits together</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          The Android app stores everything on the phone. Its only network call of its own is a waitlist sign-up, to an API route that isn&apos;t live yet. Accounts and sync are planned to go through the same API the web app already uses. The public repo has the web app, the API, the catalogue and the shared test cases. The Android and iPhone code is not pushed yet.
        </p>
        <div data-reveal style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 2, padding: '14px 16px', marginBottom: 40, lineHeight: 1.8 }}>
          {SHAPE.map(([part, desc]) => (
            <div key={part} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16 }}>
              <span style={{ color: 'var(--accent)', width: 120, flexShrink: 0 }}>{part}</span>
              <span style={{ color: 'var(--muted)', flex: '1 1 200px' }}>{desc}</span>
            </div>
          ))}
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

        {/* Web and Claude */}
        <div className="section-label" style={{ fontFamily: MONO }}>The web app and Claude</div>
        <p style={{ ...PROSE, margin: '0 0 20px' }}>
          The August build is still what tempo.clupai.com serves. Tempo is built to be added to Claude as a custom connector that signs in through Tempo&apos;s own OAuth server, with Google handling the sign-in itself, and its 40 MCP tools call the same functions as the REST API. The MCP server answers on the live API, but my notes still list adding it to Claude through the live sign-in as unchecked.
        </p>
        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/tempo/connector.webp"
            alt="The Connected apps section of the web app's Settings: an Add Tempo to Claude card with the MCP URL, a Copy URL button and three steps to add it as a custom connector and sign in with Google"
            width={1580}
            height={775}
            caption="Settings in the web app shows the URL and steps for adding Tempo to Claude. In this local copy the URL points at localhost."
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

        {/* What went wrong */}
        <div className="section-label" style={{ fontFamily: MONO }}>What went wrong</div>
        <p style={{ ...PROSE, color: 'var(--muted)', margin: '0 0 14px' }}>
          The prototype had several people sharing one phone, with profiles and PINs, and I built that into the Android app before asking whether I wanted it. I didn&apos;t: I wanted friends and family on their own accounts, able to see or help with each other&apos;s training. In December I replaced it, on paper, with sharing between accounts at four permission levels, planned for after sync. The Android app still has the old profiles.
        </p>
        <p style={{ ...PROSE, color: 'var(--muted)', margin: '0 0 40px' }}>
          Earlier, on 7 August, I pushed the planning API before its database migration, thinking a push did not deploy. It did. One dashboard endpoint returned errors for about an hour, until I rolled back, ran the migration and redeployed the same build. No data was lost, and the rule now sits in the repo: migrate first, then push.
        </p>

        {/* Where it stands */}
        <div className="section-label" style={{ fontFamily: MONO }}>Where it stands</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          The web app and the MCP server are live and get no new features. The Android app builds and runs on an emulator, but it is not on the Play Store and isn&apos;t ready for release yet. Next is the iPhone app: the scaffold is done, and the screens, the ported rules and local storage come next.
        </p>

        {/* nomnom, merged in from its own case study when it was retired */}
        <div id="nomnom" style={{ scrollMarginTop: 24 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>nomnom: the food log, retired</div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            Tempo logs my training. nomnom logged my food: a calorie tracker I fed by taking a photo of each meal. I built it twice, first as a web app driven from Claude and then as a phone app. An assistant bot I run on Grok is taking over my meal logging, so on 21 December 2026 I shut nomnom down and made its code public.
          </p>
          <div data-reveal style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 2, padding: '14px 16px', marginBottom: 20, lineHeight: 1.8 }}>
            {NOMNOM_VERSIONS.map(([when, what]) => (
              <div key={when} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16 }}>
                <span style={{ color: 'var(--accent)', width: 120, flexShrink: 0 }}>{when}</span>
                <span style={{ color: 'var(--muted)', flex: '1 1 200px' }}>{what}</span>
              </div>
            ))}
          </div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            The August version kept the model away from the numbers. Claude named each food and how much of it, and code turned that into calories from the USDA data. It was careful, but logging meant opening Claude and typing, and by November I still had not added the connector to Claude on my phone.
          </p>
          <p style={{ ...PROSE, margin: '0 0 20px' }}>
            The rebuild went the other way. The app sends the photo to Claude Haiku and gets back the foods, a calorie guess and up to three questions you answer with a tap, such as &ldquo;Any oil or butter?&rdquo;. Each answer carries its own calorie change, so confirming is addition with no second model call. The aim was a meal logged in about ten seconds. The app labels the number as a guess. I cared about the trend more than any one meal, and bet that the error would stay about the same from week to week.
          </p>
          <div data-reveal style={{ maxWidth: 300, margin: '0 auto 40px' }}>
            <Shot
              src="/projects/nomnom/today-mobile.webp"
              alt="The nomnom Today page from the August web version on a phone, from the day total down to the streak card and the Review, Scan and Settings links"
              width={1170}
              height={3585}
              caption="The August web version, from a local demo account with made-up meals."
              variant="mobile"
            />
          </div>

          <div className="section-label" style={{ fontFamily: MONO }}>Picking the model</div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            Before choosing a model I ran the app&apos;s real prompt over 30 dishes from Nutrition5k, a research set of cafeteria plates whose calories were measured by weighing.
          </p>
          <div data-reveal style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 2, padding: '14px 16px', marginBottom: 20, lineHeight: 1.8, fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ display: 'grid', gridTemplateColumns: BAKEOFF_COLUMNS, columnGap: 12, color: 'var(--muted-2)' }}>
              <span>model</span>
              <span>median error</span>
              <span>per 1,000 photos</span>
            </div>
            {NOMNOM_BAKEOFF.map(([model, error, cost]) => (
              <div key={model} style={{ display: 'grid', gridTemplateColumns: BAKEOFF_COLUMNS, columnGap: 12 }}>
                <span style={{ color: 'var(--accent)' }}>{model}</span>
                <span style={{ color: 'var(--fg-dim)' }}>{error}</span>
                <span style={{ color: 'var(--muted)' }}>{cost}</span>
              </div>
            ))}
          </div>
          <p style={{ ...PROSE, margin: '0 0 40px' }}>
            Haiku&apos;s range covers the photo sizes and settings I tried. Every model guessed high, by 21% to 52% on average. Sonnet was a little closer at about 20 times the price, and Haiku answers in about two seconds, so the app stayed on Haiku. Rewriting the prompt to size portions against the plate, weigh each food in grams before counting calories, and pick the smaller of two likely sizes brought Haiku&apos;s median error on those dishes from 38% to 32%. On 30 new dishes it went from 62% to 46%, and it still guessed high.
          </p>

          <div className="section-label" style={{ fontFamily: MONO }}>What I took from it</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
            {NOMNOM_LESSONS.map(([title, note]) => (
              <div key={title}>
                <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: GREEN, marginBottom: 6, lineHeight: 1.5 }}>{title}</div>
                <div style={{ ...PROSE }}>{note}</div>
              </div>
            ))}
          </div>

          <div className="section-label" style={{ fontFamily: MONO }}>Where nomnom went wrong</div>
          <p style={{ ...PROSE, color: 'var(--muted)', margin: '0 0 40px' }}>
            In August the plan was a fortnight of real use before writing more code. Instead I rebuilt the app, then spent late November on launch work: sign-up with Google and Apple, account deletion, a paid tier that never went on sale, an admin page and waitlist screens. Neither phone app reached the App Store or Google Play. When I shut it down, the database held three accounts and 13 meals.
          </p>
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
          <a href="https://tempo.clupai.com" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="external" size={12} /> tempo.clupai.com</a>
          <a href="https://github.com/Clupai8o0/tempo" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="github" size={12} /> source</a>
          <a href="https://github.com/Clupai8o0/nomnom" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="github" size={12} /> nomnom source</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

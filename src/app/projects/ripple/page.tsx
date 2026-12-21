import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Shot } from '@/components/case-study/shot'
import { CodePre } from '@/components/code-pre'
import { ArticleChart } from '@/components/article-chart'
import type { ChartBlock } from '@/lib/writing'

const DESCRIPTION =
  'ripple was my content system. Its last version read a week of my code and coding-agent sessions and drafted post ideas with Claude, with a leak check for work under NDA. It made 40 ideas in five runs, its research step failed on every scheduled run, and nothing was posted through it. Archived in December 2026.'

const OG_ALT = 'Diagram of the ripple pipeline: collect, scrub, write with Claude Opus 5.5 and a leak check, then an Obsidian note with a Post this box, a watcher, and Postiz, marked never deployed. A research step with Apify and Grok is marked failed on every scheduled run.'

export const metadata: Metadata = {
  title: 'ripple · post ideas from my own code',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/ripple' },
  openGraph: {
    type: 'article',
    url: '/projects/ripple',
    title: 'ripple · post ideas from my own code · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/ripple/og.webp', width: 1440, height: 720, alt: OG_ALT }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ripple · post ideas from my own code · Samridh Limbu',
    description: DESCRIPTION,
    images: ['/projects/ripple/og.webp'],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const METRICS = [
  { k: 'post ideas with drafts, 5 runs', v: '40' },
  { k: 'model cost for all 5 runs', v: '$18.23' },
  { k: 'Friday research runs that worked', v: '0 of 8' },
]

const STEPS = [
  ['Collect.', 'Every git repo under my Documents folder, only my commits, the biggest diffs, the status notes my Claude Code sessions leave, handoff files, lessons from my guardrail rules, and session transcripts cut down to my prompts and the replies. No model runs here.'],
  ['Scrub.', '12 patterns remove secrets such as private keys, API keys, tokens and passwords, plus logins inside URLs and email addresses, before any text reaches a model.'],
  ['Write.', 'Claude Opus 5.5 runs headless with read-only tools. It picks 8 stories and writes a full draft for each, for LinkedIn, X, a short vertical video or YouTube. It may dig 60 days back with git log and git show. Facts come only from the digest and the repos, and a missing detail becomes [fill in: ...] instead of a guess.'],
  ['Check.', 'Ideas from work under NDA go through a leak check, described below.'],
  ['Note.', 'The ideas land in a note in my Obsidian vault, each with a "Post this" box. Ticking it was meant to be the approval.'],
  ['Post.', 'A watcher ran every 30 minutes. For a ticked idea it would take a screenshot of the app from demo data, if that project had a recipe for one, then queue the post in a self-hosted Postiz.'],
]

const FAIL_CLOSED = `# stories/write.py, leak_check(): the repo decides, not the model's label
if i.get('repo') in client_repos or (known_repos is not None and i.get('repo') not in known_repos):
    i['client'] = True
...
if i['term_hits'] and not i.get('client'):
    i['client'], i['level'] = True, 'A'     # a personal post that mentions the client is a client post
...
if not c:
    i['level'], i['draft'], i['leak'] = 'C', '', ['leak check gave no verdict, so the draft was dropped']`

const NDA = [
  ['Where the repo lives.', 'Any repo inside my contract-work folder counted as NDA work. The code also collected words to guard on its own: folder names, email domains from the git history, remote and package names, plus a list I kept by hand.'],
  ['Three levels.', 'Each NDA idea got the safest level that still made a post. A was a general engineering lesson that names nothing. B was one line naming a skill. C was the idea only, with no draft.'],
  ['A second pass.', 'A separate Claude call read every NDA draft with the guarded words and one job: keep it, rewrite it one level down, or drop the draft. Then the word check ran again, and any hit left only the idea.'],
  ['Never scheduled.', 'An NDA post could only go into Postiz as an unscheduled draft, and the watcher ran the word check once more before sending anything.'],
  ['Kept out of the repo.', 'Diffs, drafts and logs lived in a private folder outside the repo, never in the repo itself.'],
]

const RUN_LOG = `research step failed; carrying on with code stories
8 post ideas from your code (1 CLIENT) -> ideas/2026-12-18-185443-code-posts.md`

const COST_CHART: ChartBlock = {
  type: 'chart',
  kind: 'bar',
  title: 'Model cost per run',
  subtitle: 'Claude Opus 5.5 at high effort, as Claude Code priced each call. Five runs, 8 ideas each.',
  caption: 'The leak check cost about 50 cents a run. Writing the ideas cost the rest.',
  xLabel: 'run',
  unit: 'USD',
  categories: ['27 Oct (test)', '27 Nov', '4 Dec', '11 Dec', '18 Dec'],
  series: [
    { name: 'writing the ideas', values: [4.4, 3.18, 3.14, 1.98, 2.87] },
    { name: 'leak check', values: [0.57, 0.51, 0.5, 0.58, 0.5] },
  ],
}

const LEARNINGS = [
  ['A failure that only reaches a log is invisible', 'The research step failed on every one of the 8 Friday runs, and ripple handled that by writing one line to a log and moving on. On the Fridays the code stories worked, the only alert was "8 post ideas from your code". The step that was meant to shape each draft with what was working that week never once fed one. A failed step should say so in the same place the success message goes.'],
  ['Let code decide what is under NDA', 'The model labelled each idea as NDA work or not, and the code overruled it. Where the repo lived decided, a repo name ripple did not know counted as NDA work, and a personal post that used a guarded word became an NDA post. If the second pass gave no answer, the draft was dropped. Every rule failed towards showing less.'],
  ['Ideas were not the bottleneck', 'ripple drafted 40 ideas: 29 from my own projects, 11 from NDA work. None went out through the pipeline. It solved the supply of ideas, and the supply of ideas was not what held me back.'],
  ['I built the last step before the thing it talks to', 'The watcher, the posting slots, the screenshot recipes and the Postiz client were all written and tested. Postiz itself was never deployed, so that code never sent anything. The posting end should have waited until there was something to post to.'],
  ['The obvious fix failed twice', 'In the Instagram digester, scene detection is the usual way to skip duplicate video frames. On a clip with 5 captions over one background it returned 1 frame. A voice-activity check could not tell a voiceover from song lyrics, because sung vocals count as speech. What worked was plainer: one frame a second with repeated text dropped, and a flag on any transcript that shares few words with the caption and on-screen text. Real voiceovers scored 0.63 to 0.90 on that overlap, song lyrics 0.21.'],
]

const DECISIONS = [
  ['headless Claude Code with read-only tools', 'one API call with the digest pasted in', 'The model could follow a story back through git history and read files, but it only had Read, Grep, Glob and git log, show and diff. Chaining, pipes, redirects and git options that write files were denied, and I tested that chained commands were refused.'],
  ['no saved session', 'Claude Code\'s default session files', 'ripple read my session transcripts each week. Its own runs saved no session, so it never read its own output back as if it were my work.'],
  ['a tick box in Obsidian', 'a review app', 'Ticking works in Obsidian on my phone or my Mac. A "Post this" box was the whole approval, and the watcher rewrote the line once handled so a tick could never post twice.'],
]

const TIMELINE = [
  { date: 'May 2026', title: 'The app', body: 'A Next.js "personal content OS" with a writer, a critic, memory and research. By the end of May I had cut it to one feature, Research: RSS and YouTube feeds, with Gemini reading each video itself.' },
  { date: 'Aug 2026', title: 'The Instagram digester', body: 'Turned my saved posts into text notes: an anonymous fetch, local Whisper for speech and Apple Vision for on-screen text.' },
  { date: '6 Oct 2026', title: 'The weekly research job', body: 'Scraped recent posts from creators I follow and asked Grok for trends and hook templates. The first run collected 161 posts. Its three scheduled Friday runs in October all failed: the scraping service rejected the key (HTTP 401).' },
  { date: '27 Oct 2026', title: 'ripple v1 in one day', body: 'Posts from my own code. The test run made 8 ideas in about 5 minutes for $4.97.' },
  { date: 'to 18 Dec 2026', title: 'Eight Fridays', body: '8 scheduled runs. Research failed on all 8. Code stories made a note on 4.' },
  { date: '22 Dec 2026', title: 'Archived', body: 'Grok Bot now does this job, so I stopped building ripple. The code is public.', current: true },
]

const STACK: [string, string[]][] = [
  ['v1', ['Python 3.11+ (standard library)', 'Claude Code headless (Opus 5.5)', 'launchd', 'Obsidian', 'Playwright (screenshots)', 'Postiz API', 'unittest']],
  ['Research', ['Apify', 'Grok 4.7']],
  ['Digester', ['mlx-whisper', 'Apple Vision OCR (Swift)', 'ffmpeg', 'yt-dlp', 'Gemini or OpenAI']],
  ['App', ['Next.js 16', 'SQLite', 'Drizzle', 'Vercel AI SDK', 'Gemini']],
]

export default function RipplePage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/ripple
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>ripple</h1>
            <span className="pill" style={{ fontFamily: MONO }}>may–dec 2026 · archived</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 14px' }}>
            My content system, which took four shapes in 2026. The last version read a week of my code and my coding-agent sessions every Friday, and Claude drafted posts from it for LinkedIn, X and short video. Work under NDA went through a leak check first. Its research step never worked on schedule, and nothing was posted through it.
          </p>
          <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: 0 }}>
            Archived in December 2026. The code is on <a href="https://github.com/Clupai8o0/ripple" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>GitHub</a>.
          </p>
        </div>

        {/* Hero */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/ripple/pipeline.svg"
            alt={OG_ALT}
            width={360}
            height={664}
            wide={{ src: '/projects/ripple/pipeline-wide.svg', width: 720, height: 360 }}
            caption="How v1 fitted together. ripple was a command-line job with no screen, so there are no screenshots: this diagram is drawn from the code."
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

        {/* What it was */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>What it was</div>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            ripple started in May as a Next.js app, a &quot;personal content OS&quot; meant to learn my voice, draft for every platform, critique the drafts and remember what worked. By the end of May I had cut it to one feature: a research feed of RSS and YouTube, where Gemini read each video itself rather than a transcript.
          </p>
          <p style={{ ...PROSE, margin: '0 0 14px' }}>
            In August I built a digester for my saved Instagram posts. It fetched each post with no login, transcribed it with Whisper on my Mac and read on-screen text with Apple Vision. In October I added a weekly job: scrape recent posts from creators I follow, score each by how far it beat that creator&apos;s own median, and ask Grok for trends and hook templates.
          </p>
          <p style={{ ...PROSE, margin: 0 }}>
            On 27 October I rebuilt it in one day as ripple v1, with a new source: my own code. That version is the rest of this page.
          </p>
        </div>

        {/* How v1 worked */}
        <div className="section-label" style={{ fontFamily: MONO }}>How v1 worked</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {STEPS.map(([a, b]) => (
            <p key={a} style={{ ...PROSE, margin: 0 }}>
              <span style={{ color: 'var(--fg)', fontWeight: 600 }}>{a}</span> {b}
            </p>
          ))}
        </div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          It ran every Friday at 6 pm through launchd, or on demand. It was about 1,500 lines of Python with no packages beyond the standard library, except Playwright for screenshots. Its 27 tests run with no model and no network.
        </p>

        {/* NDA */}
        <div className="section-label" style={{ fontFamily: MONO }}>Work under NDA</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Some of the code ripple read was contract work under NDA. ripple had to turn that work into posts that name no client, product or industry.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {NDA.map(([a, b]) => (
            <p key={a} style={{ ...PROSE, margin: 0 }}>
              <span style={{ color: 'var(--fg)', fontWeight: 600 }}>{a}</span> {b}
            </p>
          ))}
        </div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          The rules that mattered most are in code, not in the prompt:
        </p>
        <div style={{ marginBottom: 40 }}>
          <CodePre code={FAIL_CLOSED} lang="python" />
        </div>

        {/* What broke */}
        <div className="section-label" style={{ fontFamily: MONO }}>What broke</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>Research never ran on schedule.</span> The log holds 8 Friday runs, and the research step failed on all 8: six times the scraping service rejected the API key (HTTP 401), twice the Mac had no network. The October job had already failed the same way on its three Fridays. ripple wrote a line to its log and carried on, so the drafts never saw a single hook template.
        </p>
        <div style={{ marginBottom: 14 }}>
          <CodePre code={RUN_LOG} />
        </div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Two lines from the last Friday run. The folder path is cut short.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>Code stories worked on half the Fridays.</span> The first was skipped on purpose, because I had set a start date. Three crashed: on a file with a byte that was not valid text, on a model API it could not reach, and on data in a shape the code did not expect. The other four each made a note with 8 ideas.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>Nothing was posted through it.</span> Postiz was never deployed, and auto-posting stayed off the whole time. No &quot;Post this&quot; box was ever ticked.
        </p>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>The rest stayed on the list.</span> Tracking how posts performed was planned for v2 and never built. Neither was a planned run with a cheaper model shortlisting, to compare cost and quality.
        </p>
        <div data-reveal style={{ marginBottom: 40 }}>
          <ArticleChart block={COST_CHART} />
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
          I settled every decision for v1 in one session, one line each, and AI coding models wrote much of the code through my <Link href="/projects/cstack" style={{ color: 'var(--accent)' }}>cstack</Link> setup. DeepSeek reviewed it twice (16 findings, then 13) and Codex twice. Among the bugs they caught: chained shell commands the read-only model could still run, a wrong pattern for AWS keys, an Obsidian save that could be lost if it landed while the watcher rewrote a note, and two runs in the same minute getting the same idea ids.
        </p>

        {/* Retired */}
        <div className="section-label" style={{ fontFamily: MONO }}>Why I retired it</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          Grok Bot now does the research, the drafting and the learning, and keeps what it knows in Notion. It is a general agent with X and web search built in, plus connectors and scheduling, so it covers what ripple did without a codebase I have to keep running. I archived ripple on 22 December 2026 and made the code public.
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
          <a href="https://github.com/Clupai8o0/ripple" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}>github ↗</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

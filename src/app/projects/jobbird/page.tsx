import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Shot } from '@/components/case-study/shot'

const DESCRIPTION =
  'jobbird was my own job finder. It pulled LinkedIn jobs through Apify, ranked them against my CV with an LLM, and made a CV for each job from my real CV, checked for invented claims. It filled application forms but never pressed Submit. Built October to November 2026, archived in December 2026.'

export const metadata: Metadata = {
  title: 'jobbird · a job finder that never presses Submit',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/jobbird' },
  openGraph: {
    type: 'article',
    url: '/projects/jobbird',
    title: 'jobbird · a job finder that never presses Submit · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/jobbird/today.webp', width: 1800, height: 1163, alt: 'The jobbird Today screen: a list of suggested jobs on the left marked Strong, Possible or Wildcard, and a TikTok SRE internship open on the right with why it suits you, the job ad, and Later, No and Yes buttons' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'jobbird · a job finder that never presses Submit · Samridh Limbu',
    description: DESCRIPTION,
    images: ['/projects/jobbird/today.webp'],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

const METRICS = [
  { k: 'jobs found and ranked', v: '810' },
  { k: 'applications I sent with it', v: '24' },
  { k: 'spent on LinkedIn data', v: '$10.55' },
]

const RULES = [
  ['It never submits.', 'jobbird fills the form, I check it, and I press Submit. No setting changes this, and no code path clicks a submit button.'],
  ['True facts only.', 'A tailored CV may reorder, trim and reword my master CV, but not add a skill, a project, a date or a number. Code checks for anything new, and because that check misses some things, I read every CV too.'],
  ['It never acts on LinkedIn.', 'No follows, likes, comments or messages. LinkedIn data comes only through Apify, never from my logged-in session.'],
  ['It never writes the message.', 'For people at a company it gives talking points. I write every word I send.'],
]

const LEARNINGS = [
  ['Check what the model reads before blaming the model', 'The first ranker could barely tell jobs I wanted from jobs I didn\'t (AUC 0.52 to 0.77, where 0.5 is a coin toss). Postings say "citizens only" near the end, and the ranker only read the first 1,500 characters. Adding short windows around words like citizen, clearance and visa took it to 0.94.'],
  ['The cheapest model was enough for ranking, not for CVs', 'Once every model saw the eligibility text, Haiku 5.5, Sonnet 5.5 and Opus 5.5 all ranked within 0.01 AUC of each other, and Haiku cost 13 to 33 times less. CVs were different: Opus wrote 1 overclaim in 5 CVs, Haiku wrote 5, by moving a fact from one project to another. The whole test cost about $6.'],
  ['A word check catches words, not meaning', 'The truth check flags any new number, name, link or claim word, and checks each bullet only against its own project. On 15 test CVs it caught 3 of the 11 overclaims a judge model found. The rest were new claims built from true words, so I still read every CV before it went anywhere.'],
  ['My own notes leaked into a real CV', 'Notes to myself in the master CV, like "don\'t link this repo", turned up in a generated CV. Notes now need a marker, the code strips them, and it refuses any CV that still contains one.'],
  ['Scores pretend to be precise', 'The same job scored about 10 points apart between runs. The redesign shows a fit band (strong, possible, wildcard) and a reason, not a number.'],
  ['Personal settings make code hard to share', 'My search titles and study-date rules lived in the shared config. Moving them into a git-ignored file made the code safe to publish.'],
]

const DECISIONS = [
  ['Apify actors', 'scraping LinkedIn', 'Job and people data came from paid Apify actors, never my logged-in browser. That kept my account out of it, and a $5 monthly cap refused any run that could pass it.'],
  ['start, then poll', 'one blocking call', 'Apify\'s run-and-wait call drops at 300 seconds, so jobbird starts a run, polls it, then reads the results.'],
  ['learning from my answers', 'a fixed filter', 'Each yes or no, with a one-tap reason, updated a "what I want" note the ranker reads. One suggestion in ten was a wildcard so the search could widen, and it asked before cutting a whole area.'],
  ['a local server and one page', 'a hosted web app', 'A Python server on my laptop held the logic behind an HTTP API. It only answered requests from its own page, and paid model calls ran on one background thread.'],
]

const TIMELINE = [
  { date: '11 Oct 2026', title: 'LinkedIn only', body: 'I dropped an earlier dashboard that pulled from many job sites and started again with LinkedIn alone.' },
  { date: '12 Oct 2026', title: 'First live run', body: 'Jobs from LinkedIn ranked against my CV, a daily 7 am run, the spending cap, and the yes/no learning loop.' },
  { date: '14 Oct 2026', title: 'A CV for each job', body: 'One-page tailored CVs as PDFs, a report of what changed, and a model test to pick who writes them. The first local page went up the same day.' },
  { date: '27 Oct to 8 Nov 2026', title: 'Applying for real', body: 'An agent filled forms in my browser from jobbird\'s CVs and answers, and I pressed Submit on 24 of them.' },
  { date: '3 Nov 2026', title: 'An application agent', body: 'A backend that keeps each application\'s chat, drafts and outcome. Missing facts become questions for me. It stayed on a branch.' },
  { date: '6 to 8 Nov 2026', title: 'The redesign', body: 'A field-guide look with a fairy-wren that lives next to the name, rebuilt as the real React app on sample data.' },
  { date: '21 Dec 2026', title: 'Archived', body: 'Grok Bot now does my job search, so I stopped building jobbird. The code is public with my personal data taken out.', current: true },
]

const STACK: [string, string[]][] = [
  ['Server', ['Python 3.12', 'FastAPI', 'SQLite', 'Apify (harvestapi actors)', 'headless Chrome for PDFs', 'pytest']],
  ['Models', ['Claude Haiku 5.5 (ranking)', 'Claude Opus 5.5 (CVs)', 'one call for Anthropic, OpenAI and Gemini']],
  ['App', ['React 19', 'Vite', 'TypeScript']],
]

export default function JobbirdPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>

        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/jobbird
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>jobbird</h1>
            <span className="pill" style={{ fontFamily: MONO }}>oct–nov 2026 · archived</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 14px' }}>
            My own job finder. It pulled LinkedIn jobs every morning, ranked them against my CV, learned from my yes and no answers, and made a CV for each job from my real CV, checked for invented claims. It filled application forms, but I pressed every Submit.
          </p>
          <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: 0 }}>
            Archived in December 2026. The code is on <a href="https://github.com/Clupai8o0/jobbird" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>GitHub</a>, with my personal data removed.
          </p>
        </div>

        {/* Hero */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/jobbird/today.webp"
            alt="The jobbird Today screen: a list of suggested jobs on the left marked Strong, Possible or Wildcard, a prompt asking whether to stop showing consulting firms, and a TikTok SRE internship open on the right with why it suits you, the job ad, and Later, No and Yes buttons"
            width={1800}
            height={1163}
            caption="Today, in the redesigned app. You answer Yes, No or Later on each job. After four noes to consulting firms it asks before hiding them all. The person in these shots, Alex Rivera, is sample data."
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
            I finish my degree in June 2027 and needed internships now and graduate roles after that. Job boards kept showing me roles I couldn&apos;t take: senior ones, citizens-only ones, and ones that clashed with my study dates.
          </p>
          <p style={{ ...PROSE, margin: 0 }}>
            jobbird was built in three stages, one at a time: find jobs, apply for them, then find the people at each company worth talking to. I built it for me alone, so every rule below is one I set for myself.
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
            src="/projects/jobbird/apply.webp"
            alt="The jobbird Apply screen: tabs Ad, CV, Answers, Browser and Outcome, with the Browser tab showing a filled application form for an Affinda internship and a yellow banner saying You're in control. The check on the page is yours to do."
            width={1800}
            height={1163}
            caption="Apply. jobbird fills the form and then hands over: the banner says who is in control, and the captcha and Submit are always mine."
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
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>A redesign argued out by three models.</span> I picked a field-guide look from several mockups, then had Codex, Grok and DeepSeek argue the whole flow over two rounds, with Claude judging. That settled 19 decisions: Later instead of Skip, so a job waits until tomorrow; a source behind every CV line; chat that suggests a change you accept before it applies; and a People view that cites a public fact for each person.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>An application agent.</span> A backend that keeps one record per application: its chat, its drafts and how it ended. A worker drafts the CV and answers, quoting the source of each answer, and turns any missing fact into a question for me. It filled real forms in headless Chrome in its 108 tests without submitting one. It stayed on a branch.
        </p>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          <span style={{ color: 'var(--fg)', fontWeight: 600 }}>Rules about when I can work.</span>{' '}My study dates and work-hour limits became hard rules for the ranker, along with today&apos;s date, so a full-time job starting mid-semester ranks low however well it fits.
        </p>
        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/jobbird/people.webp"
            alt="The jobbird People screen for Affinda: an engineering manager's card with what jobbird read from public sources, two questions to ask, and a note to read their post first and write the message yourself"
            width={1800}
            height={1163}
            caption="People. Each suggestion cites a public fact, with questions to ask, and leaves the writing to you. The people here are made up for the demo."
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
          I set the rules, the build order and the contracts, and AI coding models wrote much of the code through my <Link href="/projects/cstack" style={{ color: 'var(--accent)' }}>cstack</Link> setup. Every change was reviewed by at least one other model and by me.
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
          <a href="https://github.com/Clupai8o0/jobbird" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}>github ↗</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

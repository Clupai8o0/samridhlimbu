import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Icon } from '@/components/icons'
import { Shot } from '@/components/case-study/shot'

const DESCRIPTION =
  'The site for my software company: a Next.js 16 rebuild around one funnel, the Build Risk Check, later grown with a blog, more case studies and products, and an idea toy.'

export const metadata: Metadata = {
  title: 'clupai.com · the site for my software company',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/clupai' },
  openGraph: {
    type: 'article',
    url: '/projects/clupai',
    title: 'clupai.com · the site for my software company · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/clupai/question.webp', width: 2880, height: 1800, alt: 'The first question of the Build Risk Check: What are you building? with four answers' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'clupai.com · the site for my software company · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/clupai/question.webp', alt: 'The first question of the Build Risk Check: What are you building? with four answers' }],
  },
}

const MONO = '"JetBrains Mono", var(--font-mono), monospace'
const SANS = 'Inter, var(--font-inter), sans-serif'
const DISPLAY = 'Manrope, var(--font-manrope), sans-serif'
const GREEN = 'var(--term-green)'

const PROSE = { fontFamily: SANS, fontSize: 15, color: 'var(--fg-dim)', lineHeight: 1.65, maxWidth: 640 }

// Counted on origin/main (4bb3399), 31 Dec 2026:
// git rev-list --count origin/main; grep -c '^    slug:' src/data/{cases,posts,products}.ts
const METRICS = [
  { k: 'commits since April', v: '144' },
  { k: 'case studies', v: '18' },
  { k: 'products on the shelves', v: '13' },
  { k: 'blog posts', v: '5' },
]

const SHAPE: [string, string][] = [
  ['src/app/', 'Next.js 16 pages: home, work and its case studies, products, blog, how it works, about, start'],
  ['src/data/*.ts', 'case studies, products and posts as typed data, so every page of a kind renders the same way'],
  ['lib/risk-check.ts', 'the eight questions, the points and the advice, imported by the form, the result page and the API'],
  ['api/start-capture', 'rate limit and bot check, scores the answer code again, emails the result and pings Telegram'],
  ['motion/routes.js', 'picks one motion module per page; it downloads at the same time as boot.js'],
  ['motion/*.js', 'GSAP timelines, matter-js for the towers, the home letters and the shelves, and the corner mascot'],
  ['public/play.html', 'the /play toy: one static file with no libraries, served at /play by a rewrite'],
]

const DECISIONS = [
  ['one offer and one funnel', 'a page per service', 'The old site had a page per service, industry, suburb and comparison. The rebuild deleted them and kept one offer. Each old URL answers with a permanent redirect to /start, /products, /work or the home page, so links already out there still land on a live page.'],
  ['a score worked out from a code', 'trusting the browser', 'The eight answers travel as one digit each, like 01011104. The result page and the capture API both work the score out from that code, so a result link can be shared and the browser never sends a score. Five of the answers carry points. The total is scaled so the safest set of answers scores 100. The three lowest-scoring areas become the risks, and ties are broken in a fixed order.'],
  ['the result whatever the email does', 'a result that waits on the send', 'The last step asks for a name and email, then opens /start/result whether the capture call worked or not. A failed bot check, a missing mail key or a network error still shows the result, and the page says the copy did not go out. The result page renders on the server from the code alone. With JavaScript off, /start is one plain form with all eight questions and no contact step.'],
  ['an idea read once from the link', 'an idea kept in the address bar', 'The "build this with us" link on /play carries the idea as ?idea=, cut to 300 characters without splitting an emoji. /start reads it once, keeps it for the visit and takes it out of the address bar, so a refresh cannot bring back text the visitor has since edited. The server strips control characters and caps it at 300 again before it goes out with the lead.'],
  ['loader lines as CSS', 'loader lines from React', 'On a slow first load the loader talks: a line at 3 s, another at 6.5 s, two jokes picked for the visit at 10 s and 13 s, a nudge at 16 s, and it gives up at 22 s. A small inline script picks the jokes and writes them as CSS strings, and CSS timers show them. The loader the server sends never changes, so the server and browser versions always match, and a fast load lifts before the first line.'],
  ['plain links after a give-up', 'a curtain that waits forever', 'Internal links run a column sweep: dark columns rise, the next page loads behind them, and they peel away. If the next page is not ready in 8 s, motion gives up and links go back to plain links. After a give-up nothing would lift the columns again, so the visitor would be stuck.'],
  ['at most five boxes a shelf', 'one long shelf', 'Every product on the page is still being built, so all thirteen sit taped up on three shelves: two of four boxes and one of five. Seven of the pictures are blurred, five are sharp, and one box has a line of text instead. When a product is marked released, an "Out now" shelf appears above them at eye level. At most five go on a shelf, so no box gets squeezed thin. Each shelf has its own physics, which runs only while the shelf is on screen and moving. It takes fixed steps, so it runs at the same speed on a 60 Hz or a 120 Hz screen.'],
  ['physics with firm rules', 'free-falling blocks', 'Each answer in the check drops a block onto a tower. The rules are strict: no bounce, a short drop, a block at most 1.4 times as wide as the one below, and a block that has sat still is pinned in place. A riskier answer gives a narrower block a little off centre. The result page unpins the blocks before it knocks the tower, so a low score can still fall.'],
]

const TIMELINE = [
  { date: '21 Apr 2026', title: 'First commit', body: 'A Next.js site for the company. By mid-May it had service, industry, suburb and comparison pages, pricing, a blog and two free tools.' },
  { date: '4–6 Nov 2026', title: 'The rebuild', body: 'One offer, a new look and every page redone in three days, 39 commits. Codex, Grok and DeepSeek reviewed the code between rounds.' },
  { date: '7 Nov 2026', title: 'Live on clupai.com', body: 'The rebuild deployed. Old URLs answer with permanent (308) redirects.' },
  { date: '10 Nov 2026', title: 'Blog, loader and transitions', body: 'The blog, a refresh of the case studies, two lower shelves for products in the works, the talking loader and the page transitions, in 24 commits.' },
  { date: '18 Nov 2026', title: 'Corner mascot', body: 'A blue blob in the bottom-left corner, plus a new product case study and post.' },
  { date: '4 Dec 2026', title: 'Phones and /play', body: 'A tighter phone layout, the /play idea toy, the mascot menu, and ideas carried into the check.' },
  { date: '26 Dec 2026', title: 'Privacy and cookies', body: 'A rewritten privacy policy, and a cookie prompt for visitors from the EU, EEA, UK and Switzerland before Google Analytics loads.' },
  { date: '29–30 Dec 2026', title: 'Current build', body: 'Products and case studies brought up to date, and every product moved to "In the works". This build (4bb3399) is the one live now.', current: true },
]

const STACK: [string, string[]][] = [
  ['Frontend', ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'GSAP', 'matter-js', 'Lenis']],
  ['Backend', ['Next.js route handlers', 'Resend', 'Cal.com API', 'Upstash rate limit', 'Cloudflare Turnstile', 'Telegram bot']],
  ['Infra', ['Vercel', 'Vercel Analytics', 'Speed Insights', 'Google Analytics']],
]

export default function ClupaiPage() {
  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger style={{ maxWidth: 720, margin: '0 auto', padding: '36px 20px' }}>
        <PageHeader />

        {/* breadcrumb */}
        <div data-stagger-item style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginBottom: 16 }}>
          <span style={{ color: 'var(--accent)' }}>❯</span>{' '}
          cd <Link href="/projects" style={{ color: 'var(--fg)', textDecoration: 'none' }}>projects</Link>/clupai
        </div>

        {/* Banner */}
        <div data-stagger-item style={{ padding: '24px 0', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', columnGap: 12, rowGap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'var(--text-2xl)', lineHeight: 1.1, margin: 0, letterSpacing: '-0.025em', color: 'var(--fg)' }}>clupai.com</h1>
            <span className="pill" style={{ color: GREEN, borderColor: 'rgba(74,222,128,0.3)', fontFamily: MONO }}>● live · build of 30 Dec 2026</span>
          </div>
          <p style={{ ...PROSE, fontSize: 'var(--text-base)', margin: '0 0 18px' }}>
            The site for clupai, my software company. In November we rebuilt it around one offer and one way in: an eight-question Build Risk Check that gives a founder a score and three risks before any call. Since then it has grown a blog, more case studies (10 to 18) and products (8 to 13), a mascot in the corner and a toy that makes up app ideas. This page is about how the site is built and why.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href="https://clupai.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontFamily: MONO }}><Icon name="external" size={12} /> clupai.com</a>
            <a href="https://github.com/Clupai8o0/clupai" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="github" size={12} /> code</a>
          </div>
        </div>

        {/* Hero shot */}
        <div data-stagger-item style={{ marginBottom: 24 }}>
          <Shot
            src="/projects/clupai/question.webp"
            alt="The first question of the Build Risk Check on a dark blurred photo: What are you building? with four answers, A platform or marketplace, An app for customers, A tool for my business, Not sure yet, and a blue blob peeking up in the bottom-left corner"
            width={2880}
            height={1800}
            caption="The first of eight questions on /start. Unless a caption says otherwise, the screenshots and clips come from a local copy of the 8 December build (commit 49480b9) with no keys and made-up answers. Nothing was sent."
            priority
          />
        </div>

        {/* Metrics */}
        <div data-reveal className="cs-metrics" style={{ marginBottom: 12 }}>
          {METRICS.map((m) => (
            <div key={m.k} style={{ padding: '14px 16px 14px 0' }}>
              <div data-count style={{ fontFamily: DISPLAY, fontSize: 'var(--text-lg)', color: 'var(--accent)', fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{m.v}</div>
              <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1.4 }}>{m.k}</div>
            </div>
          ))}
        </div>
        <p style={{ ...PROSE, fontSize: 'var(--text-sm)', color: 'var(--muted)', margin: '0 0 40px' }}>
          Counted in the repo on 31 December: commits on main, and the entries in the case study, product and post data files. All thirteen products are marked as still being built, though some, like Tempo and Digest, are already open to use.
        </p>

        {/* Problem */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-label" style={{ fontFamily: MONO }}>The problem</div>
          <p style={{ ...PROSE, margin: 0 }}>
            Until November the site had pages for services, industries, Melbourne suburbs, comparisons and pricing, plus a blog and two free tools. Then the company stopped selling websites, SEO and automation and kept one offer: the first version of a product, built by a date both sides sign. The site needed one next step to match, and it had to be useful to a founder who never hires us. After that, it needed proof: the work we have done and the products we are building.
          </p>
        </div>

        {/* How it works */}
        <div className="section-label" style={{ fontFamily: MONO }}>How it works</div>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Most pages end with a link to /start. The check asks eight multiple-choice questions, one per screen, and each answer drops a block onto a tower. The last step asks where to send the result. The result page shows a score out of 100 and the three weakest areas, each with something to do this week. Unless the budget answer is under A$10k, it also offers a 30-minute call. Each lead is emailed and sent to a Telegram chat.
        </p>
        <div style={{ fontFamily: MONO, fontSize: 'var(--text-xs)', background: 'var(--bg-2)', borderRadius: 2, padding: '14px 16px', marginBottom: 24, lineHeight: 1.8 }}>
          {SHAPE.map(([part, desc]) => (
            <div key={part} style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16 }}>
              <span style={{ color: 'var(--accent)', width: 140, flexShrink: 0 }}>{part}</span>
              <span style={{ color: 'var(--muted)', flex: '1 1 200px' }}>{desc}</span>
            </div>
          ))}
        </div>

        {/* Clip */}
        <div data-reveal style={{ marginBottom: 40 }}>
          <div style={{ borderRadius: 2, overflow: 'hidden', background: 'var(--bg-2)' }}>
            <video
              src="/projects/clupai/demo.mp4"
              poster="/projects/clupai/demo-poster.webp"
              controls
              muted
              playsInline
              preload="metadata"
              aria-label="Walkthrough of the Build Risk Check: eight answers build a tower of blocks, then the result page shows a score of 64"
              style={{ width: '100%', height: 'auto', aspectRatio: '1440 / 900', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <p style={{ fontFamily: SANS, fontSize: 'var(--text-sm)', color: 'var(--muted)', lineHeight: 1.6, margin: '10px 0 0' }}>
            Eight answers, a tower, then the result, sped up 1.4 times. Recorded on the November build, before the corner mascot; the questions, scoring and tower have not changed since. The clip skips the contact step, and nothing was submitted.
          </p>
        </div>

        {/* Result shot */}
        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/clupai/result.webp"
            alt="The result page: Your Build Risk Check, a large yellow score of 64, the line Out of 100, and higher is safer, and a tower of coloured blocks starting to topple"
            width={2880}
            height={1800}
            caption="The result for a made-up set of answers, with the tower being knocked. The three risks and their advice sit below the score."
          />
        </div>

        {/* Play */}
        <div className="section-label" style={{ fontFamily: MONO }}>The idea toy</div>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          /play is a blue blob that makes up app ideas. Press &quot;give me an idea&quot; and it fills a template: one of twelve audiences, one of four styles, one of four sentence shapes, and sometimes a twist. Typing &quot;simpler&quot;, &quot;weirder&quot; or &quot;for cafés&quot; changes the idea. The ideas come from word lists and rules, not a model. &quot;build this with us&quot; opens the check with the idea on the first question, and the idea goes out with the lead. You can also pet the blob and feed it treats.
        </p>
        <div data-reveal style={{ marginBottom: 24 }}>
          <div style={{ borderRadius: 2, overflow: 'hidden', background: 'var(--bg-2)' }}>
            <video
              src="/projects/clupai/play-demo.mp4"
              poster="/projects/clupai/play-demo-poster.webp"
              controls
              muted
              playsInline
              preload="metadata"
              aria-label="Walkthrough of /play: the blob suggests an app idea, the idea is made simpler, then build this with us opens the Build Risk Check with the idea shown above the first question"
              style={{ width: '100%', height: 'auto', aspectRatio: '1440 / 900', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <p style={{ fontFamily: SANS, fontSize: 'var(--text-sm)', color: 'var(--muted)', lineHeight: 1.6, margin: '10px 0 0' }}>
            An idea, made simpler, then carried into the check, sped up 1.25 times. Nothing was submitted.
          </p>
        </div>
        <div data-reveal style={{ maxWidth: 480, margin: '0 auto 40px' }}>
          <Shot
            src="/projects/clupai/play-mobile.webp"
            alt="/play on a phone: a give me an idea button, a box to change the idea, a build this with us link, and a speech bubble from the blue blob suggesting a thank-you wall for house shares"
            width={1170}
            height={2532}
            caption="/play on a phone. The idea in the bubble is one the templates made up."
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

        {/* Shelf shot */}
        <div data-reveal style={{ marginBottom: 40 }}>
          <Shot
            src="/projects/clupai/shelf-mascot.webp"
            alt="The products page, What we're building. Pull one: an In the works shelf with taped-up boxes for Tempo, Digest, Clearroll and Acknowledgement Force, the last one blurred. In the corner the blue blob has a menu open: hi ._. what are we doing? with Build Risk Check and play with me"
            width={2880}
            height={1800}
            caption="/products as a shelf, with the corner mascot's menu open. Taken from the live site on 31 December 2026. The shelves are laid out by CSS, so the page works without JavaScript. With it, you can drag a box sideways to knock it over."
          />
        </div>

        {/* Mascot */}
        <div className="section-label" style={{ fontFamily: MONO }}>The corner mascot</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          A blue blob peeks up from the bottom-left corner. It ducks while you scroll and before a page change, then comes back. The first tap opens a menu with the Build Risk Check and /play; a second tap goes to the check. On /start it reads which question you are on and keeps you company (&quot;halfway there.&quot;, &quot;last one ._.&quot;). It is plain JavaScript with no library. The motion code starts it, and on /start it reads the question counter on the page, so the form never has to know it exists.
        </p>

        {/* Motion */}
        <div className="section-label" style={{ fontFamily: MONO }}>Motion</div>
        <p style={{ ...PROSE, margin: '0 0 40px' }}>
          Motion is an extra layer. With reduced motion on or JavaScript off, the motion code never loads, and the loader, the page transitions and the mascot do not exist. Each page shows its plain version, and the home hero is a still wordmark filled with one app picture. A picture that is still loading shows a grey placeholder band. On phones, the pinned sections hold for less scrolling, so a quick flick does not trap the reader.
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

        {/* Next */}
        <div className="section-label" style={{ fontFamily: MONO }}>What is next</div>
        <p style={{ ...PROSE, color: 'var(--muted)', margin: '0 0 40px' }}>
          The /play ideas are scripted for now. The code keeps the part that changes an idea in one function, so it can be swapped for a model call later without touching the rest of the toy.
        </p>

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
          <a href="https://clupai.com/start" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="external" size={12} /> take the Build Risk Check</a>
          <a href="https://clupai.com/play" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="external" size={12} /> play with the blob</a>
          <a href="https://github.com/Clupai8o0/clupai" target="_blank" rel="noopener noreferrer" className="btn" style={{ fontFamily: MONO }}><Icon name="github" size={12} /> source</a>
          <Link href="/projects" className="btn btn-ghost" style={{ fontFamily: MONO }}>← back to projects</Link>
        </div>

      </div>
    </PageShell>
  )
}

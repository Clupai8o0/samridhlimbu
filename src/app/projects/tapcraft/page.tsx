import type { Metadata } from 'next'
import { Montserrat } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'
import { PageShell } from '@/components/page-shell'
import { pageJsonLd } from '@/lib/seo'
import { PageHeader } from '@/components/page-header'
import { Icon } from '@/components/icons'
import { Shot } from '@/components/case-study/shot'
import { CodePre } from '@/components/code-pre'
import { PROJECTS } from '@/lib/data'
import { KeychainStage } from './_components/keychain-stage'
import { TiltArt } from './_components/tilt-art'
import { Wordmark } from './_components/wordmark'
import './tapcraft.css'

const DESCRIPTION =
  'Co-founder of TapCraft Studio, Feb–Oct 2026. I built the headless Shopify store for our 3D-printed NFC keychains in Next.js 16. Its React Three Fiber configurator came from the starting scaffold and was kept behind a redirect; the March build of the store is still live.'

export const metadata: Metadata = {
  title: 'TapCraft Studio · headless Shopify store',
  description: DESCRIPTION,
  alternates: { canonical: '/projects/tapcraft' },
  openGraph: {
    type: 'article',
    url: '/projects/tapcraft',
    title: 'TapCraft Studio · Samridh Limbu',
    description: DESCRIPTION,
    images: [{ url: '/projects/tapcraft/configurator.webp', width: 2880, height: 1656, alt: 'The TapCraft 3D NFC tag configurator with a blue keychain on a grid and the colour tab open' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TapCraft Studio · Samridh Limbu',
    description: DESCRIPTION,
    images: ['/projects/tapcraft/configurator.webp'],
  },
}

// The store's own typeface (tapcraft.shop sets headings and body in Montserrat).
const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
})

const CODE = {
  fontFamily: 'var(--tc-mono)',
  fontSize: 'var(--text-xs)',
  lineHeight: 1.7,
  color: 'var(--fg-dim)',
  background: 'var(--bg-2)',
  borderRadius: 12,
  padding: '18px 20px',
  margin: 0,
  overflowX: 'auto' as const,
  whiteSpace: 'pre' as const,
}

const METRICS = [
  { k: 'store pages buyers can reach', v: '7' },
  { k: 'B2B rebuild page routes', v: '21' },
  { k: 'lines in the Blender script', v: '510' },
]

const MODEL_CODE = `const isRound = shape === "round-tag";

return (
  <group position={[0, t / 2 + 0.01, 0]}>
    {isRound ? (
      <mesh ref={meshRef} castShadow receiveShadow>
        <cylinderGeometry args={[w / 2, w / 2, t, 64]} />
        <meshPhysicalMaterial color={color} {...materialProps} />
      </mesh>
    ) : (
      <RoundedBox ref={meshRef} args={[w, t, h]} radius={Math.max(radius, 0.005)} smoothness={4}>
        <meshPhysicalMaterial color={color} {...materialProps} />
      </RoundedBox>
    )}
  </group>
);`

const CHECKOUT_CODE = `const handleCheckout = useCallback(() => {
  if (!checkoutUrl) return;

  try {
    const url = new URL(checkoutUrl);
    if (typeof upTag !== "undefined") {
      const linker = upTag("app", "linker");
      if (linker) url.searchParams.set("_upl", linker);
    }
    window.location.href = url.toString();
  } catch {
    window.location.href = checkoutUrl;
  }
}, [checkoutUrl]);`

const TIMELINE = [
  { date: '7 Feb 2026', title: 'Scaffold', body: 'Started from a Claude Code scaffold in my own repo. It already had the configurator, the 3D viewer and a Shopify client that falls back to mock products.' },
  { date: '12–13 Feb 2026', title: 'Home page', body: 'Reworked the home page design over two days in a separate repo, partly with Claude Code.' },
  { date: '15 Feb 2026', title: 'Store goes into the shared repo', body: 'Connected the Storefront API and built the product pages, then the cart and checkout. That evening a redirect sent /customize to the contact page. Apart from about an hour on 1 March, it has been there since.' },
  { date: '1–2 Mar 2026', title: 'Affiliate tracking', body: 'Added the UpPromote script and the checkout linker. An affiliates page went up and came down the same day. The last commit, on 2 March, is the build tapcraft.shop still serves.' },
  { date: 'Apr–Jul 2026', title: 'B2B rebuild', body: 'A new site for business orders: 21 page routes, a quote form checked with Zod, and a hero keychain made by a Blender script. It has a preview deployment and never replaced the store.' },
  { date: 'Oct 2026', title: 'Ended', body: 'My co-founder role ended.', current: true },
]

const DECISIONS: { pick: string; over: string; note: string; art?: { src: string; alt: string }; glyph?: { big: string; small: string } }[] = [
  {
    pick: 'Headless on the Storefront API',
    over: 'a Shopify theme',
    note: 'Shopify still holds the products, the cart and the checkout. Everything else is a Next.js app in our own repo, so the pages, metadata and tracking are ordinary code.',
    glyph: { big: '{ }', small: 'GraphQL' },
  },
  {
    pick: 'A Shopify cart',
    over: 'a cart kept by the site',
    note: 'The site keeps only the cart ID in localStorage. After every add, update or remove, Shopify sends the whole cart back with its lines, prices and checkout URL, and the drawer shows that.',
    art: { src: '/projects/tapcraft/art/store.webp', alt: 'Illustration: an open black box holding a blue keychain tag on a steel ring' },
  },
  {
    pick: 'An affiliate ID on the checkout link',
    over: 'losing the referral at checkout',
    note: 'Checkout runs on Shopify\'s domain, so the referral would be lost on the way there. The cart adds UpPromote\'s linker value to the checkout URL before it redirects.',
    art: { src: '/projects/tapcraft/art/link.webp', alt: 'Illustration: a blue chain link and a chrome chain link joined by a copper ring' },
  },
  {
    pick: 'A keychain modelled by script',
    over: 'modelling it by hand',
    note: 'For the B2B rebuild, a 510-line Blender Python script builds the keychain in millimetres: a top plate with a TC relief, a 25 mm NTAG215 inlay and a base with a pocket for it. It exports a Draco-compressed GLB, so changing a size means running the script again. The keychain at the top of this page is built to the same sizes, with the brand icon as its relief.',
    art: { src: '/projects/tapcraft/art/batch.webp', alt: 'Illustration: a black tray of blue keychain tags and steel rings, laid out in rows' },
  },
]

export default function TapcraftPage() {
  const tapcraft = PROJECTS.find(p => p.slug === 'tapcraft')

  return (
    <PageShell jsonLd={pageJsonLd(metadata)}>
      <div data-stagger className={`tc ${montserrat.variable}`}>

        {/* Sits over the top of the stage, so the hero fills the first screen. */}
        <div className="tc-wrap tc-top" style={{ paddingTop: 36 }}>
          <PageHeader />
          <nav data-stagger-item aria-label="Breadcrumb" className="tc-crumb">
            <Link href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <span>TapCraft</span>
          </nav>
        </div>

        <div data-stagger-item>
          <KeychainStage
            fallback={
              <Image
                src="/projects/tapcraft/configurator.webp"
                alt="The TapCraft 3D NFC Tag Configurator with a blue keychain on a grid"
                width={2880}
                height={1656}
                sizes="(max-width: 759px) 88vw, 640px"
              />
            }
          >
            {[
              <div key="hero">
                <div className="tc-ch-head">
                  <p className="tc-kicker tc-fade" style={{ ['--i' as string]: 0 }}>
                    Co-founder · Feb – Oct 2026 · <span className="tc-ended">ended</span>
                  </p>
                  <h1 className="tc-title">
                    <span className="sr-only">TapCraft Studio</span>
                    <span className="tc-line" style={{ ['--i' as string]: 0 }}><Wordmark className="tc-wm" /></span>
                  </h1>
                </div>
                <div className="tc-ch-foot">
                  <p className="tc-lede tc-fade" style={{ ['--i' as string]: 2 }}>
                    I co-founded a Melbourne studio that 3D-prints NFC keychains, and built its store: Next.js 16 on Shopify&apos;s Storefront API.
                  </p>
                  <div className="tc-actions tc-fade" style={{ ['--i' as string]: 3 }}>
                    <a href="https://tapcraft.shop" target="_blank" rel="noopener noreferrer" className="tc-btn tc-btn-primary">Visit tapcraft.shop <Icon name="external" size={13} /></a>
                    <a href="#story" className="tc-btn tc-btn-text">Read the case study <span aria-hidden="true">↓</span></a>
                  </div>
                </div>
              </div>,

              <div key="tap" className="tc-ch-head">
                <p className="tc-kicker tc-fade"><b>01</b>The product</p>
                <h2 className="tc-h">
                  <span className="tc-line" style={{ ['--i' as string]: 0 }}><span>Tap it on a phone.</span></span>
                  <span className="tc-line" style={{ ['--i' as string]: 1 }}><span>It opens a link.</span></span>
                </h2>
                <p className="tc-lede tc-fade" style={{ ['--i' as string]: 2 }}>
                  Each keychain has an NFC chip inside. Hold it to a phone and the phone opens the link stored on the chip.
                </p>
              </div>,

              <div key="layers" className="tc-ch-head">
                <p className="tc-kicker tc-fade"><b>02</b>Three layers</p>
                <h2 className="tc-h">
                  <span className="tc-line" style={{ ['--i' as string]: 0 }}><span>Sized by a script,</span></span>
                  <span className="tc-line" style={{ ['--i' as string]: 1 }}><span>in millimetres.</span></span>
                </h2>
                <p className="tc-lede tc-fade" style={{ ['--i' as string]: 2 }}>
                  Built here to the B2B rebuild&apos;s Blender script: a 40 mm plate, a 2.2 mm base with a pocket, a 25 mm NTAG215 inlay with six antenna loops, and a 1.8 mm top. The relief is the TapCraft icon.
                </p>
              </div>,

              <div key="make" className="tc-ch-head">
                <p className="tc-kicker tc-fade"><b>03</b>Make one</p>
                <h2 className="tc-h">
                  <span className="tc-line" style={{ ['--i' as string]: 0 }}><span>Pick a colour.</span></span>
                </h2>
                <p className="tc-lede tc-fade" style={{ ['--i' as string]: 1 }}>
                  <span className="tc-only-3d">Swatches and material settings are copied from the store&apos;s configurator. Drag the keychain to turn it.</span>
                  <span className="tc-only-flat">The 3D keychain can&apos;t run in this browser. The picture is the store&apos;s configurator, with its colour and material choices.</span>
                </p>
              </div>,
            ]}
          </KeychainStage>
        </div>

        <div id="story" className="tc-story">
          <div className="tc-wrap">

            {/* Intro + metrics */}
            <section className="tc-section tc-intro" data-reveal>
              <p className="tc-statement">
                TapCraft had two co-founders. I connected the scaffold&apos;s catalogue to Shopify, then wrote the product pages, cart, checkout and affiliate tracking myself. <em>My co-founder added the analytics tag and the favicon. The store is still live.</em>
              </p>
              <div className="tc-metrics">
                {METRICS.map((m) => (
                  <div key={m.k}>
                    <div data-count className="tc-metric-v">{m.v}</div>
                    <div className="tc-metric-k">{m.k}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Context */}
            <section className="tc-section">
              <div className="section-label">Context</div>
              <div className="tc-split">
                <div>
                  <h2 className="tc-h">A keychain that holds a link.</h2>
                  <p className="tc-body">
                    The product is a 3D-printed keychain with an NFC chip inside: tap it on a phone and it opens a link. TapCraft sold them from Melbourne through a Shopify store I built on a Claude Code scaffold, starting in February 2026.
                  </p>
                </div>
                <TiltArt src="/projects/tapcraft/art/print.webp" alt="Illustration: a glossy black 3D printer head drawing the first blue outline of a rounded-square tag" tag="illustration" />
              </div>
            </section>

            {/* The configurator */}
            <section className="tc-section">
              <div className="section-label">The 3D configurator</div>
              <div className="tc-section-head">
                <h2 className="tc-h">It came with the scaffold, and stayed behind a redirect.</h2>
                <p className="tc-body">
                  I barely touched the configurator. I moved its swatches to the brand blue and its tab animation to GSAP, and the 3D code is still as generated. It draws the tag from numbers instead of loading a model file. Five shapes are one rounded box sized from width, height, thickness and corner radius; the round tag is a disc. Picking a colour changes a prop on the material of the mesh already in the scene, so nothing is downloaded. Materials set roughness and metalness, and PETG and resin add clearcoat, so resin looks glossier than wood-filled PLA.
                </p>
              </div>
              <div data-reveal style={{ marginBottom: 40 }}>
                <Shot
                  src="/projects/tapcraft/configurator.webp"
                  alt="The TapCraft 3D NFC Tag Configurator: a blue keychain on a grid, with tabs for shape, colour, material, NFC, text and upload, and the colour tab open on #1E73FF"
                  width={2880}
                  height={1656}
                  caption="The configurator with TapCraft Blue picked. The configurator shots come from a local copy of the live store's code, running on mock data; on tapcraft.shop this page redirects to Contact."
                />
              </div>
              <div data-reveal style={{ marginBottom: 40 }}>
                <Shot
                  src="/projects/tapcraft/colour-switch.webp"
                  alt="The same keychain rendered three times on a light grid: in blue, in orange and in green"
                  width={2460}
                  height={560}
                  caption="Three swatches picked in turn: TapCraft Blue, Coral (an orange) and Forest Green. Each frame is a fresh page load with the same camera."
                />
              </div>
              <div className="tc-shots-2">
                <div data-reveal>
                  <CodePre style={CODE} code={MODEL_CODE} lang="tsx" />
                  <div className="tc-code-cap">The model as the scaffold generated it, from src/components/customize/ThreeDViewerCanvas.tsx, trimmed. Colour and material arrive as props.</div>
                </div>
                <Shot
                  src="/projects/tapcraft/configurator-phone.webp"
                  alt="The configurator on a phone: the keychain in gold above the shape, colour, material, NFC, text and upload tabs, with #ca8a04 selected"
                  width={1170}
                  height={2320}
                  caption="On a phone, with Gold picked. The model sits above the tabs."
                  variant="mobile"
                />
              </div>
            </section>

            {/* The store */}
            <section className="tc-section">
              <div className="section-label">The store</div>
              <div className="tc-split" style={{ marginBottom: 48 }}>
                <div>
                  <h2 className="tc-h">Shopify keeps the money. The site keeps the rest.</h2>
                  <p className="tc-body">
                    Products come from the Storefront API over GraphQL, including custom fields for the material, NFC chip, production time and size. The cart is a Shopify cart. Product pages add lines and the drawer updates and removes them, all through the Cart API, and the Checkout button sends the buyer to Shopify&apos;s own checkout page with any affiliate ID attached.
                  </p>
                </div>
                <TiltArt src="/projects/tapcraft/art/store.webp" alt="Illustration: an open black box holding a blue keychain tag on a steel ring" tag="illustration" />
              </div>
              <div data-reveal style={{ marginBottom: 48, maxWidth: 760 }}>
                <CodePre style={CODE} code={CHECKOUT_CODE} lang="tsx" />
                <div className="tc-code-cap">From src/components/cart/CartDrawer.tsx: the UpPromote linker goes onto Shopify&apos;s checkout URL as _upl.</div>
              </div>
              <div data-reveal>
                <Shot
                  src="/projects/tapcraft/desktop.webp"
                  alt="The TapCraft Studio home page: headline 'Tap Into the Future' with catalogue and contact buttons, above a video of a 3D printer bed"
                  width={2400}
                  height={1500}
                  caption="tapcraft.shop, the live store. Captured before this rewrite; the home page hero still matched on 28 October 2026."
                />
              </div>
            </section>

            {/* Decisions */}
            <section className="tc-section">
              <div className="section-label">Key technical decisions</div>
              <div className="tc-deck">
                {DECISIONS.map((d, i) => (
                  <article key={d.pick} className="tc-card" style={{ ['--i' as string]: i }}>
                    <div>
                      <div className="tc-card-num">0{i + 1} / 0{DECISIONS.length}</div>
                      <h3 className="tc-card-title">{d.pick}</h3>
                      <div className="tc-card-over">instead of {d.over}</div>
                      <p className="tc-body">{d.note}</p>
                    </div>
                    {d.art ? (
                      <Image className="tc-card-art" src={d.art.src} alt={d.art.alt} width={1152} height={864} sizes="(max-width: 999px) 100vw, 900px" />
                    ) : d.glyph ? (
                      <div className="tc-card-glyph" aria-hidden="true">
                        <div>{d.glyph.big}<small>{d.glyph.small}</small></div>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            {/* Timeline */}
            <section className="tc-section">
              <div className="section-label">Timeline</div>
              <div className="tc-timeline">
                {TIMELINE.map((e) => (
                  <div key={e.date} className="tc-event" data-current={e.current ? '' : undefined}>
                    <div className="tc-event-date">{e.date}</div>
                    <div>
                      <div className="tc-event-title">{e.title}</div>
                      <div className="tc-event-body">{e.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* What I'd do differently */}
            <section className="tc-section">
              <div className="section-label">What I&apos;d do differently</div>
              <div data-reveal>
                <p className="tc-quote">Ship the configurator small, or cut it.</p>
                <p className="tc-body">
                  Its text and upload tabs never drew anything on the model; a version with only shape and colour could have gone live in February.
                </p>
              </div>
            </section>

            {/* Stack */}
            {tapcraft ? (
              <section className="tc-section" style={{ marginBottom: 72 }}>
                <div className="section-label">Stack</div>
                <div className="tc-stack">
                  {Object.entries(tapcraft.stack).map(([label, items]) => (
                    <div key={label}>
                      <div className="tc-stack-k">{label}</div>
                      <div className="tc-stack-v">{(items as string[]).map(s => <div key={s}>{s}</div>)}</div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <div className="tc-end">
              <a href="https://tapcraft.shop" target="_blank" rel="noopener noreferrer" className="tc-btn tc-btn-primary">Visit tapcraft.shop <Icon name="external" size={13} /></a>
              <Link href="/projects" className="tc-btn tc-btn-text"><span aria-hidden="true">←</span> All projects</Link>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

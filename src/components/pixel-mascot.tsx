'use client'

// The clupai.com corner blob, redrawn as pixel art. It peeks up from the
// bottom-left corner, ducks while you scroll or change page, follows the
// pointer with its eyes, blinks, and smiles when you hover it. A click boops
// it; a double-click opens the match questionnaire. Rub it side to side and a pixel hand comes in
// and pats its head, pet-pet style, the way clupai.com/play does.
//
// Each frame is rasterised by hand into a tiny canvas (no anti-aliasing),
// then scaled up with `image-rendering: pixelated`, so every edge and every
// step of the motion lands on the pixel grid.

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { openMatch } from '@/components/match/match-funnel'

type RGB = [number, number, number]
type Spring = { x: number; v: number }

// Palette: clupai's brand blue, with one shade and one highlight step.
const BLUE: RGB = [0x4d, 0xa3, 0xff]
const SHADE: RGB = [0x2f, 0x7c, 0xd9]
const LIGHT: RGB = [0x9c, 0xcd, 0xff]
const INK: RGB = [0x07, 0x07, 0x07]
const WHITE: RGB = [0xff, 0xff, 0xff]
const BLUSH: RGB = [0xc9, 0x9b, 0xe8]
const HEART: RGB = [0xff, 0x79, 0xb8]

// The hand: skin, its shade and highlight, and a dark outline.
const HAND: Record<string, RGB> = {
  o: [0x4a, 0x2c, 0x1e],
  s: [0xf2, 0xc3, 0x9b],
  d: [0xd2, 0x96, 0x6c],
  h: [0xfd, 0xe0, 0xc6],
}

// Logical canvas, in art pixels. The body is RX x RY; only its top shows.
// The canvas is taller than the body so the hand and hearts fit above it.
const RX = 15
const RY = 14
const W = 36
const H = 38

const BOOPS = ['boop.', 'hi ._.', 'hehe.', 'that tickles ._.', 'just watching ._.']
const HINT = 'double-click me ._.'

// Pet-pet hand seen from above: back of the hand on top, thumb on the left,
// four fingers hanging down onto the head. `ax` is the column over the middle
// fingers, which rest on the head. Two poses: raised with the fingers straight,
// and pressed with them curled (shorter, so the hand drops onto the head).
const HAND_UP = {
  ax: 9,
  rows: [
    '......ooooooooo...',
    '.....ossssssssso..',
    '....osshhssssssso.',
    '..oosshhssssssssso',
    '.ossssssssssssssso',
    'osssssssssssddddso',
    'osssssssssssssssso',
    '.ossossossossosso.',
    '..ooossossossosso.',
    '....ossossossosso.',
    '.....ooossossooo..',
    '........oo.oo.....',
  ],
}
const HAND_DOWN = {
  ax: 9,
  rows: [
    '......ooooooooo...',
    '.....ossssssssso..',
    '....osshhssssssso.',
    '..oosshhssssssssso',
    '.ossssssssssssssso',
    'osssssssssssddddso',
    'osssssssssssssssso',
    '.ossoddossossoddo.',
    '..oo.oooddoddooo..',
    '........oo.oo.....',
  ],
}

// The pet-pet gif's beat: five frames per pat, and how far the head squashes on each.
const PAT_SQ = [0, 0.5, 1, 1, 0.5]
const PAT_CYCLE = 0.3

const HEART_ROWS = ['.o.o.', 'ooooo', '.ooo.', '..o..']

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rand = (a: number, b: number) => a + Math.random() * (b - a)

function step(s: Spring, target: number, k: number, d: number, dt: number)
{
  s.v += ((target - s.x) * k - s.v * d) * dt
  s.x += s.v * dt
}

type Pose = {
  cy: number      // body centre, art px from canvas top
  sq: number      // squash: >0 wider and shorter
  pat: number     // pet-pet squash, 0..1, from the bottom edge
  tilt: number    // body rotation, radians
  lookX: number   // -1..1
  lookY: number   // -1..1
  blink: number   // 0 open, 1 shut
  bliss: boolean  // being petted: eyes closed in happy ^ ^ arcs
  happy: boolean
  hand: { x: number; lift: number; down: boolean } | null
  hearts: { x: number; y: number }[]
}

function render(img: ImageData, p: Pose)
{
  const d = img.data
  d.fill(0)
  const put = (x: number, y: number, c: RGB) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= W || y >= H) {
      return
    }
    const i = (y * W + x) * 4
    d[i] = c[0]
    d[i + 1] = c[1]
    d[i + 2] = c[2]
    d[i + 3] = 255
  }

  // Each pat squashes the body flat and wide, its bottom edge fixed
  // (the pet-pet generator's numbers: 0.8 -> 0.9 wide, 0.8 -> 0.55 tall).
  const cx = W / 2
  const base = p.cy + RY
  const rx = RX * (1 + p.sq) * (1 + 0.125 * p.pat)
  const ry = RY * (1 - p.sq) * (1 - 0.3125 * p.pat)
  const cy = Math.round(base - ry)
  const c = Math.cos(p.tilt)
  const s = Math.sin(p.tilt)

  // Body: a rotated ellipse, sampled at pixel centres.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - cx
      const dy = y + 0.5 - cy
      const u = (dx * c + dy * s) / rx
      const v = (-dx * s + dy * c) / ry
      const r2 = u * u + v * v
      if (r2 > 1) {
        continue
      }
      let col = BLUE
      if (r2 > 0.72 && u * 0.55 + v * 0.85 > 0.32) {
        col = SHADE
      } else if ((u + 0.52) ** 2 + (v + 0.6) ** 2 < 0.014) {
        col = LIGHT
      }
      put(x, y, col)
    }
  }

  // Face: two round eyes with a shine, a 7 px gap between them, shifted by the look.
  const fx = cx + p.lookX * 2.2 + Math.sin(p.tilt) * 4
  const fy = cy - ry * 0.62 + p.lookY * 1.2
  const exL = Math.round(fx - 5)
  const exR = exL + 9
  const ey = Math.round(fy)
  const shut = p.blink > 0.5
  for (const ex of [exL, exR]) {
    if (p.bliss) {
      // A row higher than the open eye, so the arcs stay clear of the smile.
      put(ex - 1, ey, INK)
      put(ex, ey - 1, INK)
      put(ex + 1, ey - 1, INK)
      put(ex + 2, ey, INK)
    } else if (shut) {
      put(ex, ey + 1, INK)
      put(ex + 1, ey + 1, INK)
    } else {
      for (let yy = 0; yy < 3; yy++) {
        put(ex, ey + yy, INK)
        put(ex + 1, ey + yy, INK)
      }
      put(ex, ey, WHITE)
    }
  }

  // Mouth, centred in the gap (columns exL+2 .. exL+8).
  const mx = exL + 5
  if (p.happy) {
    // The soft smile: a small curve with a pixel of air to each eye, and blush.
    put(mx - 2, ey + 2, INK)
    put(mx - 1, ey + 3, INK)
    put(mx, ey + 3, INK)
    put(mx + 1, ey + 3, INK)
    put(mx + 2, ey + 2, INK)
    for (let k = 0; k < 3; k++) {
      put(exL - 2 + k, ey + 4, BLUSH)
      put(exR + 1 + k, ey + 4, BLUSH)
    }
  } else {
    put(mx - 1, ey + 2, INK)
    put(mx, ey + 2, INK)
    put(mx + 1, ey + 2, INK)
  }

  // The hand rests its fingertips on the top of the head under it.
  if (p.hand) {
    const sprite = p.hand.down ? HAND_DOWN : HAND_UP
    const hx = cx + p.hand.x
    const t = clamp((hx + 0.5 - cx) / rx, -1, 1)
    const headTop = cy - ry * Math.sqrt(1 - t * t)
    const rows = sprite.rows
    const top = Math.round(headTop) - rows.length + 1 - p.hand.lift
    const left = Math.round(hx) - sprite.ax
    rows.forEach((row, yy) => {
      for (let xx = 0; xx < row.length; xx++) {
        const col = HAND[row[xx]]
        if (col) {
          put(left + xx, top + yy, col)
        }
      }
    })
  }

  for (const h of p.hearts) {
    HEART_ROWS.forEach((row, yy) => {
      for (let xx = 0; xx < row.length; xx++) {
        if (row[xx] === 'o') {
          put(h.x + xx - 2, h.y + yy, HEART)
        }
      }
    })
  }
}

export function PixelMascot()
{
  const pathname = usePathname()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hitRef = useRef<HTMLButtonElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  // Shared with the loop: set by the route effect below.
  const awayUntil = useRef(0)

  useEffect(() => {
    awayUntil.current = performance.now() + 650
  }, [pathname])

  useEffect(() => {
    const canvas = canvasRef.current
    const hit = hitRef.current
    const bubble = bubbleRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !hit || !bubble || !ctx) {
      return
    }
    const img = ctx.createImageData(W, H)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    const mouse = { x: 0, y: 0, inside: false, at: -1e9 }
    let lastScroll = -1e9
    let hovering = false
    let poke = 0
    let sayUntil = 0
    let said = false

    const vis: Spring = { x: 0, v: 0 }
    const hov: Spring = { x: 0, v: 0 }
    const sq: Spring = { x: 0, v: 0 }
    const lx: Spring = { x: 0, v: 0 }
    const ly: Spring = { x: 0, v: 0 }
    let glanceX = 0
    let glanceY = 0
    let nextGlance = 0
    let nextBlink = performance.now() + rand(1200, 3500)
    let blinkAt = -1e9

    // Petting: rubbing builds `pet`, which drains over time. Past a point the hand comes in.
    let pet = 0
    let petDir = 0
    let petTravel = 0
    let petLastX: number | null = null
    let purred = false
    const handVis: Spring = { x: 0, v: 0 }
    let handX = 0
    let patPhase = 0
    let patFrame = -1
    let hearts: { x: number; y: number; born: number }[] = []
    let downX = 0
    let dragTravel = 0  // pointer travel since the last press
    let rubs = [false, false]  // were the last two clicks rubs?

    // Art px across one CSS px, set each frame.
    let px = 4
    let left = 18

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.inside = true
      mouse.at = performance.now()
    }
    const onLeave = () => {
      mouse.inside = false
    }
    const onScroll = () => {
      lastScroll = performance.now()
    }
    const say = (text: string, ms: number) => {
      bubble.textContent = text
      sayUntil = performance.now() + ms
    }
    const onEnter = (e: PointerEvent) => {
      hovering = true
      petLastX = e.clientX
    }
    const onExit = () => {
      hovering = false
      petLastX = null
    }
    // A stroke is horizontal travel over the body; each turn of direction is a pat-worthy rub.
    const onRub = (e: PointerEvent) => {
      const x = e.clientX
      if (petLastX == null) {
        petLastX = x
        return
      }
      const dx = x - petLastX
      petLastX = x
      dragTravel += Math.abs(dx)
      if (Math.abs(dx) < 0.5) {
        return
      }
      const bodyW = RX * 2 * px
      const dir = Math.sign(dx)
      petTravel += Math.abs(dx)
      pet = Math.min(1.5, pet + Math.abs(dx) / (bodyW * 2.2))
      if (dir !== petDir && petTravel > bodyW * 0.04) {
        pet = Math.min(1.5, pet + 0.12)
        petTravel = 0
        if (!reduce.matches) {
          sq.v += 2.5
        }
      }
      petDir = dir
    }
    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      dragTravel = 0
    }
    const onClick = (e: MouseEvent) => {
      // A rub that ends in a click (a touch drag) is petting, not a click.
      // Total travel, so a rub that ends back where it started is caught too.
      const rub = dragTravel > 8 || Math.abs(e.clientX - downX) > 8
      rubs = [rubs[1], rub]
      if (rub) {
        return
      }
      sq.v += 6
      say(BOOPS[poke++ % BOOPS.length], 1400)
    }
    const onDouble = () => {
      if (rubs[0] || rubs[1]) {
        return
      }
      say('let\'s find your fit ._.', 1400)
      setTimeout(openMatch, 220)
    }
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    hit.addEventListener('pointerenter', onEnter)
    hit.addEventListener('pointerleave', onExit)
    hit.addEventListener('pointermove', onRub)
    hit.addEventListener('pointerdown', onDown)
    hit.addEventListener('click', onClick)
    hit.addEventListener('dblclick', onDouble)

    let prev = performance.now()
    let raf = 0
    let lastKey = ''
    let nudgeOpen = false
    let nextNudgeCheck = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - prev) / 1000, 1 / 30)
      prev = now
      const still = reduce.matches

      // Art-pixel size: 4 on desktop, 2 on phones so it stays out of the text.
      px = innerWidth < 600 ? 2 : 4
      left = innerWidth < 600 ? 6 : 18

      // The match nudge card takes this corner while it is open: stay ducked under it.
      if (now > nextNudgeCheck) {
        nudgeOpen = !!document.querySelector('[data-match-nudge]')
        nextNudgeCheck = now + 300
      }
      const away = now < awayUntil.current || nudgeOpen
      const scrolling = !still && now - lastScroll < 700
      const hovTarget = hovering && !scrolling && !away ? 1 : 0
      if (still) {
        hov.x = hovTarget
        hov.v = 0
      } else {
        step(hov, hovTarget, 120, 15, dt)
      }
      const target = (away && !still) || nudgeOpen ? -2 : scrolling ? 1 : RY * lerp(0.95, 1.3, hov.x)
      if (still) {
        vis.x = target
        vis.v = 0
      } else {
        step(vis, target, away ? 210 : scrolling ? 160 : 90, away ? 24 : scrolling ? 22 : 11, dt)
      }
      if (still) {
        sq.x = 0
        sq.v = 0
      } else {
        step(sq, 0, 260, 12, dt)
      }

      // Petting drains on its own, fast once the pointer leaves, at once when it ducks.
      pet = Math.max(0, pet - dt * (hovering ? 0.35 : 1.5))
      if (away || scrolling) {
        pet = 0
      }
      const petting = pet > 0.35
      if (pet > 0.6 && !purred) {
        purred = true
        say('hehe ._.', 1500)
      }
      if (pet < 0.05) {
        purred = false
      }

      // The hand: slides in once it has been rubbed a bit, then pats on the gif's beat.
      const handTarget = hovering && pet > 0.3 && !away && !scrolling ? 1 : 0
      if (still) {
        handVis.x = handTarget
        handVis.v = 0
      } else {
        step(handVis, handTarget, 70, 14, dt)
      }
      let press = 0
      if (handVis.x > 0.02) {
        // Reduced motion: the hand rests on the head without patting.
        if (!still) {
          patPhase += dt / PAT_CYCLE
        }
        const f = still ? 1 : Math.floor(patPhase * PAT_SQ.length) % PAT_SQ.length
        if (!still && f === 2 && patFrame !== 2 && Math.random() < 0.35) {
          hearts.push({ x: handX + rand(-3, 3), y: 0, born: now })
        }
        patFrame = f
        press = still ? 0 : PAT_SQ[f] * clamp(handVis.x, 0, 1)
      } else {
        patPhase = 0
        patFrame = -1
      }
      hearts = hearts.filter((h) => now - h.born < 700)

      // Eyes: follow the pointer while it moves, else glance around.
      const bodyX = left + (W / 2) * px
      const bodyY = innerHeight - vis.x * px
      let tx = glanceX
      let ty = glanceY
      if (mouse.inside && now - mouse.at < 3500) {
        tx = clamp((mouse.x - bodyX) / 420, -1, 1)
        ty = clamp((mouse.y - bodyY) / 420, -1, 1)
      } else if (still) {
        // Reduced motion: no idle glancing, eyes rest straight ahead.
        tx = 0
        ty = 0
      } else if (now > nextGlance) {
        glanceX = rand(-0.8, 0.8)
        glanceY = rand(-0.4, 0.3)
        nextGlance = now + rand(1400, 3200)
      }
      if (still) {
        lx.x = tx
        ly.x = ty
      } else {
        step(lx, tx, 90, 14, dt)
        step(ly, ty, 90, 14, dt)
      }

      let blink = 0
      if (!still && !petting) {
        if (now > nextBlink) {
          blinkAt = now
          nextBlink = now + (Math.random() < 0.2 ? 280 : rand(2600, 5800))
        }
        const k = (now - blinkAt) / 150
        blink = k >= 0 && k < 1 ? Math.sin(k * Math.PI) : 0
      }

      const happy = hov.x > 0.5 || petting || now < sayUntil
      if (hov.x > 0.6 && !said && !petting) {
        said = true
        say(HINT, 2600)
      }
      if (hov.x < 0.2) {
        said = false
      }

      // The hand follows the pointer a little across the head.
      const handTx = clamp((mouse.x - bodyX) / px, -RX * 0.3, RX * 0.3)
      handX = handVis.x > 0.02 ? (still ? handTx : handX + (handTx - handX) * Math.min(1, dt * 10)) : handTx

      // Snap everything that moves to the art grid before drawing.
      const cy = Math.round(H - vis.x + RY)
      const headTop = cy - RY
      const pose: Pose = {
        cy,
        sq: Math.round(sq.x * 0.08 * RX) / RX,
        pat: Math.round(press * 4) / 4,
        tilt: still || petting ? 0 : Math.round(lx.x * 4) * (Math.PI / 180),
        lookX: petting ? 0 : Math.round(lx.x * 2) / 2,
        lookY: petting ? -0.5 : Math.round(ly.x * 2) / 2,
        blink,
        bliss: petting,
        happy,
        hand: handVis.x > 0.02
          ? {
            x: Math.round(handX),
            // Frame 0 lifts clear of the head; sliding in drops it from above.
            lift: (patFrame === 0 ? 1 : 0) + Math.round((1 - clamp(handVis.x, 0, 1)) * 12),
            down: patFrame >= 2 && patFrame <= 3,
          }
          : null,
        hearts: hearts.map((h) => ({
          x: Math.round(W / 2 + h.x),
          y: Math.round(headTop - 12 - (now - h.born) / 90),
        })),
      }
      const key = JSON.stringify(pose) + px + left
      if (key !== lastKey) {
        lastKey = key
        render(img, pose)
        ctx.putImageData(img, 0, 0)
        canvas.style.width = `${W * px}px`
        canvas.style.height = `${H * px}px`
        canvas.style.left = `${left}px`
        // The hit area covers the visible part of the body only.
        const top = Math.max(0, headTop) * px
        hit.style.left = `${left + (W / 2 - RX) * px}px`
        hit.style.width = `${RX * 2 * px}px`
        hit.style.height = `${Math.max(0, H * px - top)}px`
        hit.style.display = vis.x > 3 ? '' : 'none'
        // Your hand takes the cursor's place while it pats.
        hit.style.cursor = handVis.x > 0.5 ? 'none' : ''
        if (vis.x <= 3) {
          hovering = false
        }
      }

      const show = now < sayUntil && vis.x > 3
      bubble.style.opacity = show ? '1' : '0'
      if (show) {
        const bx = left + 6 * px
        // Above the hand when it is there.
        const by = innerHeight - vis.x * px - 14 - bubble.offsetHeight - clamp(handVis.x, 0, 1) * 10 * px
        bubble.style.transform = `translate(${Math.round(bx)}px, ${Math.round(by)}px)`
      }
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
      hit.removeEventListener('pointerenter', onEnter)
      hit.removeEventListener('pointerleave', onExit)
      hit.removeEventListener('pointermove', onRub)
      hit.removeEventListener('pointerdown', onDown)
      hit.removeEventListener('click', onClick)
      hit.removeEventListener('dblclick', onDouble)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} width={W} height={H} className="px-mascot" aria-hidden="true" />
      <button
        ref={hitRef}
        type="button"
        className="px-mascot-hit"
        tabIndex={-1}
        aria-hidden="true"
        style={{ display: 'none' }}
      />
      <div ref={bubbleRef} className="px-mascot-bubble" aria-hidden="true" />
    </>
  )
}

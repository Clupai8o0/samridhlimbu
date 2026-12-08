'use client'

// The clupai.com corner blob, redrawn as pixel art. It peeks up from the
// bottom-left corner, ducks while you scroll or change page, follows the
// pointer with its eyes, blinks, and smiles when you hover it. Clicking it
// opens the command palette.
//
// Each frame is rasterised by hand into a tiny canvas (no anti-aliasing),
// then scaled up with `image-rendering: pixelated`, so every edge and every
// step of the motion lands on the pixel grid.

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { openCommandPalette } from '@/components/cmd-provider'

// Palette: clupai's brand blue, with one shade and one highlight step.
const BLUE: RGB = [0x4d, 0xa3, 0xff]
const SHADE: RGB = [0x2f, 0x7c, 0xd9]
const LIGHT: RGB = [0x9c, 0xcd, 0xff]
const INK: RGB = [0x07, 0x07, 0x07]
const WHITE: RGB = [0xff, 0xff, 0xff]
const CHEEK: RGB = [0xff, 0x79, 0xb8]

// Logical canvas, in art pixels. The body is RX x RY; only its top shows.
const RX = 15
const RY = 14
const W = 36
const H = 24

const LINES = ['hi ._.', 'click me for a look around', 'boop.', 'just watching ._.']

type RGB = [number, number, number]
type Spring = { x: number; v: number }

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
  tilt: number    // body rotation, radians
  lookX: number   // -1..1
  lookY: number   // -1..1
  blink: number   // 0 open, 1 shut
  happy: boolean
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

  const cx = W / 2
  const rx = RX * (1 + p.sq)
  const ry = RY * (1 - p.sq)
  const c = Math.cos(p.tilt)
  const s = Math.sin(p.tilt)

  // Body: a rotated ellipse, sampled at pixel centres.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - cx
      const dy = y + 0.5 - p.cy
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

  // Face: two eyes 7 px apart, high on the body, shifted by the look.
  const fx = cx + p.lookX * 2.2 + Math.sin(p.tilt) * 4
  const fy = p.cy - ry * 0.62 + p.lookY * 1.2
  const exL = Math.round(fx - 4)
  const exR = Math.round(fx + 3)
  const ey = Math.round(fy)
  const shut = p.blink > 0.5
  for (const ex of [exL, exR]) {
    if (shut) {
      put(ex, ey + 1, INK)
      put(ex + 1, ey + 1, INK)
    } else if (p.happy) {
      // ^ ^ eyes, 3 px wide: the right one shifts left a pixel to stay symmetric.
      const hx = ex === exR ? ex - 1 : ex
      put(hx, ey + 1, INK)
      put(hx + 1, ey, INK)
      put(hx + 2, ey + 1, INK)
    } else {
      for (let yy = 0; yy < 3; yy++) {
        put(ex, ey + yy, INK)
        put(ex + 1, ey + yy, INK)
      }
      put(ex, ey, WHITE)
    }
  }

  // Mouth, centred between the eyes.
  const mx = exL + 4 // centre column of the gap (eyes are exL..exL+1 and exL+7..exL+8)
  const my = ey + 2
  if (p.happy) {
    // Five pixels wide, centred in the 5 px gap between the eyes.
    put(mx - 2, my + 1, INK)
    put(mx - 1, my + 2, INK)
    put(mx, my + 2, INK)
    put(mx + 1, my + 2, INK)
    put(mx + 2, my + 1, INK)
    put(exL - 2, ey + 3, CHEEK)
    put(exL - 1, ey + 3, CHEEK)
    put(exR + 2, ey + 3, CHEEK)
    put(exR + 3, ey + 3, CHEEK)
  } else {
    put(mx - 1, my, INK)
    put(mx, my, INK)
    put(mx + 1, my, INK)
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
    const onEnter = () => {
      hovering = true
    }
    const onExit = () => {
      hovering = false
    }
    const onClick = () => {
      sq.v += 6
      say(LINES[poke++ % LINES.length], 1400)
      setTimeout(openCommandPalette, 220)
    }
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    hit.addEventListener('pointerenter', onEnter)
    hit.addEventListener('pointerleave', onExit)
    hit.addEventListener('click', onClick)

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
      const px = innerWidth < 600 ? 2 : 4
      const left = innerWidth < 600 ? 6 : 18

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
      if (!still) {
        if (now > nextBlink) {
          blinkAt = now
          nextBlink = now + (Math.random() < 0.2 ? 280 : rand(2600, 5800))
        }
        const k = (now - blinkAt) / 150
        blink = k >= 0 && k < 1 ? Math.sin(k * Math.PI) : 0
      }

      const happy = hov.x > 0.5 || now < sayUntil
      if (hov.x > 0.6 && !said) {
        said = true
        say('click me for a look around', 2600)
      }
      if (hov.x < 0.2) {
        said = false
      }

      // Snap everything that moves to the art grid before drawing.
      const pose: Pose = {
        cy: Math.round(H - vis.x + RY),
        sq: Math.round(sq.x * 0.08 * RX) / RX,
        tilt: still ? 0 : Math.round(lx.x * 4) * (Math.PI / 180),
        lookX: Math.round(lx.x * 2) / 2,
        lookY: Math.round(ly.x * 2) / 2,
        blink,
        happy,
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
        const top = Math.max(0, pose.cy - RY) * px
        hit.style.left = `${left + (W / 2 - RX) * px}px`
        hit.style.width = `${RX * 2 * px}px`
        hit.style.height = `${Math.max(0, H * px - top)}px`
        hit.style.display = vis.x > 3 ? '' : 'none'
        if (vis.x <= 3) {
          hovering = false
        }
      }

      const show = now < sayUntil && vis.x > 3
      bubble.style.opacity = show ? '1' : '0'
      if (show) {
        const bx = left + 6 * px
        const by = innerHeight - vis.x * px - 14 - bubble.offsetHeight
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
      hit.removeEventListener('click', onClick)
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

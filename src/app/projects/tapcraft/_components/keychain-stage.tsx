'use client'

/*
 * The TapCraft scroll stage: one WebGL canvas pinned for four viewport heights
 * while the copy changes over it. The keychain is built here in three.js to
 * the B2B rebuild's Blender script sizes, with the traced brand icon as its
 * relief; this page moves its layers apart and recolours its shells.
 *
 * Motion ideas come from the morgue vault, rebuilt without GSAP or Lenis:
 * - cg-silenceo / cg-offficestud: canvas behind scrolling copy, slow float,
 *   framing taken from the model's own bounding box.
 * - cg-silver-pinewood-menu: pointer tilt at 0.05 easing and a point light
 *   that follows the pointer ten times faster, so the light leads the turn.
 * - cg-sofihealth-product-scroll-animation: one 0..1 progress value driving
 *   every effect from its own slice, an iris mask and lines that slide out
 *   from under their own clip.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type * as THREE_NS from 'three'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'

type Three = typeof THREE_NS

const noSubscribe = () => () => {}

// The store configurator's own presets (ColorSelector.tsx, ThreeDViewerCanvas.tsx).
export const SWATCHES = [
  { name: 'TapCraft Blue', hex: '#1E73FF' },
  { name: 'Coral', hex: '#f97316' },
  { name: 'Forest Green', hex: '#166534' },
  { name: 'Gold', hex: '#ca8a04' },
  { name: 'Lavender', hex: '#a78bfa' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#1a1a1a' },
] as const

export const MATERIALS = [
  { id: 'pla', name: 'PLA', props: { roughness: 0.5, metalness: 0.1, clearcoat: 0, clearcoatRoughness: 0 } },
  { id: 'petg', name: 'PETG', props: { roughness: 0.3, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0 } },
  { id: 'resin', name: 'Resin', props: { roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 } },
  { id: 'wood', name: 'Wood PLA', props: { roughness: 0.8, metalness: 0, clearcoat: 0, clearcoatRoughness: 0 } },
  { id: 'carbon', name: 'Carbon PLA', props: { roughness: 0.4, metalness: 0.3, clearcoat: 0, clearcoatRoughness: 0 } },
] as const

const CHAPTERS = [
  { id: 'hero', label: 'TapCraft', at: 0 },
  { id: 'tap', label: 'Tap', at: 0.3 },
  { id: 'layers', label: 'Layers', at: 0.6 },
  { id: 'make', label: 'Make one', at: 0.9 },
] as const

// Scroll ranges where each chapter's copy is on screen.
const RANGES: [number, number][] = [[-1, 0.18], [0.2, 0.43], [0.47, 0.73], [0.77, 2]]

interface Pose {
  rx: number; ry: number; rz: number
  x: number; y: number; s: number
  explode: number; rings: number; spin: number
}

const HALF_PI = Math.PI / 2

// Where the model goes, worked out from the real layout on each resize. The
// copy sits centred above it (and, in some chapters, below it); y[i] and s[i]
// centre and size the model in the free band chapter i leaves. lx moves the
// exploded view left so its labels fit on the right.
interface Frame { y: number[]; s: number[]; lx: number }

function poses(f: Frame): { at: number; p: Pose }[] {
  const hero: Pose = { rx: HALF_PI - 0.42, ry: -0.55, rz: 0.12, x: 0, y: f.y[0], s: f.s[0], explode: 0, rings: 0, spin: 0 }
  const tap: Pose = { rx: HALF_PI - 0.08, ry: 0.05, rz: 0, x: 0, y: f.y[1], s: f.s[1], explode: 0, rings: 1, spin: 0 }
  const layers: Pose = { rx: 0.62, ry: -0.7, rz: 0, x: f.lx, y: f.y[2] - 0.3 * f.s[2], s: f.s[2], explode: 1, rings: 0, spin: 0 }
  const make: Pose = { rx: HALF_PI - 0.3, ry: -0.3, rz: 0.05, x: 0, y: f.y[3], s: f.s[3], explode: 0, rings: 0, spin: 1 }
  return [
    { at: 0, p: hero }, { at: 0.15, p: hero },
    { at: 0.26, p: tap }, { at: 0.4, p: tap },
    { at: 0.52, p: layers }, { at: 0.7, p: layers },
    { at: 0.82, p: make }, { at: 1, p: make },
  ]
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function poseAt(keys: { at: number; p: Pose }[], v: number): Pose {
  if (v <= keys[0].at) return keys[0].p
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (v <= b.at) {
      const t = ease((v - a.at) / (b.at - a.at || 1))
      const out = {} as Pose
      for (const k of Object.keys(a.p) as (keyof Pose)[]) {
        out[k] = a.p[k] + (b.p[k] - a.p[k]) * t
      }
      return out
    }
  }
  return keys[keys.length - 1].p
}

function chapterAt(v: number) {
  for (let i = RANGES.length - 1; i >= 0; i--) {
    if (v >= RANGES[i][0]) {
      return v <= RANGES[i][1] ? i : -1
    }
  }
  return 0
}

// The keychain in millimetres. Sizes are the B2B Blender script's PARAMS
// (tapcraft-v3/scripts/blender/hero-keychain-tc.py); the relief on top is the
// brand icon, traced from tapcraft-icon.png, in place of the script's TC and ∞.
const P = {
  size: 40, corner: 8, bevel: 0.4,
  base: 2.2, floor: 0.7, pocketR: 12.9, top: 1.8, raise: 0.7,
  tagR: 12.5, tagT: 0.25, loops: 6, loopMin: 3, loopMax: 11, wire: 0.18, ic: 1.8, icH: 0.35,
  holeR: 2, holeInset: 6, ringR: 3, ringT: 0.5, ringOut: 4,
  gap: 15, logoScale: 0.78,
  height: 2.2 + 1.8 + 0.7,
}

const ICON_URL = '/projects/tapcraft/3d/tapcraft-icon.svg'

// Colours sampled from the icon: the C runs from cyan at the top to blue.
const C_TOP = '#5fdcff'
const C_BOTTOM = '#2468ff'
const SWOOSH = '#2f86ff'

type Shape = THREE_NS.Shape

function plateShape(THREE: Three, inset: number, holes: { x: number; y: number; r: number }[]): Shape
{
  const h = P.size / 2 - inset
  const r = P.corner - inset
  const s = new THREE.Shape()
  s.moveTo(-h + r, -h)
  s.lineTo(h - r, -h)
  s.absarc(h - r, -h + r, r, -HALF_PI, 0, false)
  s.lineTo(h, h - r)
  s.absarc(h - r, h - r, r, 0, HALF_PI, false)
  s.lineTo(-h + r, h)
  s.absarc(-h + r, h - r, r, HALF_PI, Math.PI, false)
  s.lineTo(-h, -h + r)
  s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false)
  for (const c of holes) {
    const hole = new THREE.Path()
    hole.absarc(c.x, c.y, c.r + inset, 0, Math.PI * 2, true)
    s.holes.push(hole)
  }
  return s
}

// One shell layer: the plate outline extruded upward from y = bottom, with
// the same soft 0.4 mm rim the Blender script bevels on.
function shellLayer(THREE: Three, mat: THREE_NS.Material, bottom: number, thick: number, holes: { x: number; y: number; r: number }[])
{
  const bt = Math.min(P.bevel, thick / 3)
  const geo = new THREE.ExtrudeGeometry(plateShape(THREE, P.bevel, holes), {
    depth: thick - bt * 2,
    bevelEnabled: true,
    bevelThickness: bt,
    bevelSize: P.bevel,
    bevelSegments: 5,
    curveSegments: 28,
  })
  geo.translate(0, 0, bt)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.x = -HALF_PI
  mesh.position.y = bottom
  return mesh
}

function buildKeychain(THREE: Three, shellMat: THREE_NS.Material)
{
  const model = new THREE.Group()
  const base = new THREE.Group()
  const tag = new THREE.Group()
  const top = new THREE.Group()
  model.add(base, tag, top)

  // Hole in the upper-right corner, 6 mm in from each edge (plate x/y, y = up the icon).
  const hc = P.size / 2 - P.holeInset
  const hole = { x: hc, y: hc, r: P.holeR }

  base.add(shellLayer(THREE, shellMat, 0, P.floor, [hole]))
  base.add(shellLayer(THREE, shellMat, P.floor, P.base - P.floor, [hole, { x: 0, y: 0, r: P.pocketR }]))
  top.add(shellLayer(THREE, shellMat, P.base, P.top, [hole]))

  // NTAG215 inlay: a 25 mm disc, six antenna loops and the IC, seated in the pocket.
  const substrate = new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: 0.3 })
  substrate.color.setRGB(0.92, 0.78, 0.58, THREE.LinearSRGBColorSpace)
  const copper = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.22 })
  copper.color.setRGB(0.86, 0.5, 0.22, THREE.LinearSRGBColorSpace)
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(P.tagR, P.tagR, P.tagT, 96), substrate)
  disc.position.y = P.floor + P.tagT / 2
  tag.add(disc)
  const loopY = P.floor + P.tagT + P.wire / 2
  for (let i = 0; i < P.loops; i++) {
    const r = P.loopMin + (P.loopMax - P.loopMin) * (i / (P.loops - 1))
    const loop = new THREE.Mesh(new THREE.TorusGeometry(r, P.wire / 2, 8, 120), copper)
    loop.rotation.x = HALF_PI
    loop.position.y = loopY
    tag.add(loop)
  }
  const ic = new THREE.Mesh(new THREE.BoxGeometry(P.ic, P.icH, P.ic), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.4, clearcoat: 0.6 }))
  ic.rotation.y = Math.PI / 4
  ic.position.y = loopY
  tag.add(ic)

  // Split ring through the corner hole, pushed 4 mm out along the diagonal.
  // Plate y maps to model -z, so the upper-right corner is (+x, -z).
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe9ecf2, metalness: 1, roughness: 0.07 })
  const ring = new THREE.Mesh(new THREE.TorusGeometry(P.ringR, P.ringT, 24, 96), chrome)
  const d = P.ringOut / Math.SQRT2
  ring.position.set(hc + d, P.base + P.top / 2, -(hc + d))
  ring.rotation.y = Math.PI / 4
  top.add(ring)

  return { model, base, tag, top }
}

type SVGPaths = SVGResult['paths']

// The icon's traced paths, extruded 0.7 mm above the top shell like the
// script's relief: a white T, the C with its cyan-to-blue run, the blue swoosh
// and sparkles. Glossy enamel, so the studio strips slide across them.
function buildLogo(THREE: Three, SVGLoader: typeof import('three/examples/jsm/loaders/SVGLoader.js').SVGLoader, paths: SVGPaths)
{
  const group = new THREE.Group()
  const s = (P.size / 500) * P.logoScale
  const bt = 0.16
  const enamel = { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5 }
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.16, ...enamel })
  const blue = new THREE.MeshPhysicalMaterial({ color: SWOOSH, metalness: 0.15, ...enamel })
  const grad = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.15, ...enamel })
  const top = new THREE.Color(C_TOP)
  const bottom = new THREE.Color(C_BOTTOM)
  const c = new THREE.Color()
  // The C's own span in the icon, in px: rows 84 to 327.
  const cTop = (84 - 250) * s
  const cBottom = (327 - 250) * s

  for (const path of paths) {
    const parent = (path.userData?.node as Element | undefined)?.parentElement?.id
    const geo = new THREE.ExtrudeGeometry(SVGLoader.createShapes(path), {
      depth: P.raise - bt * 2,
      bevelEnabled: true,
      bevelThickness: bt,
      bevelSize: 2.2,
      bevelOffset: -2.2,
      bevelSegments: 4,
      curveSegments: 10,
    })
    geo.translate(-250, -250, bt)
    geo.scale(s, s, 1)
    let mat: THREE_NS.Material = parent === 'white' ? white : blue
    if (parent === 'c') {
      const pos = geo.getAttribute('position')
      const col = new Float32Array(pos.count * 3)
      for (let i = 0; i < pos.count; i++) {
        c.copy(top).lerp(bottom, clamp01((pos.getY(i) - cTop) / (cBottom - cTop)))
        col[i * 3] = c.r
        col[i * 3 + 1] = c.g
        col[i * 3 + 2] = c.b
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
      mat = grad
    }
    // +90° about x: SVG y (down the icon) becomes model +z, extrusion goes down,
    // so the relief sits on the top shell from P.base + P.top up by P.raise.
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.x = HALF_PI
    mesh.position.y = P.base + P.top + P.raise
    group.add(mesh)
  }
  return group
}

// A black studio with soft strip lights, baked into the environment map.
// The black resin shell and the enamel relief read as glossy because these
// strips reflect across them as the keychain turns.
function studioScene(THREE: Three)
{
  const scene = new THREE.Scene()
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x030405, side: THREE.BackSide }))
  scene.add(room)
  const strip = (w: number, h: number, power: number, pos: [number, number, number], tint = 0xffffff) => {
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    m.color.set(tint).multiplyScalar(power)
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)
    mesh.position.set(...pos)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
  }
  strip(9, 0.7, 2.4, [0, 5.4, 4.8])
  strip(12, 4, 0.45, [0, 9, -2])
  strip(0.7, 8, 5, [-6.5, 0.5, 3])
  strip(0.5, 8, 3.6, [6.5, 0, -1.5])
  strip(7, 2, 1.6, [0, -1, -9], 0x4d8dff)
  strip(5, 0.8, 0.7, [2.5, -5.5, 5.5])
  return scene
}

const DEFAULT_COLOR = SWATCHES.findIndex(s => s.name === 'Black')
const DEFAULT_MATERIAL = MATERIALS.findIndex(m => m.id === 'resin')

export function KeychainStage({ fallback, children }: { fallback: React.ReactNode; children: React.ReactNode[] })
{
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])
  const pinRef = useRef<HTMLDivElement>(null)
  const pick = useRef({ color: SWATCHES[DEFAULT_COLOR].hex as string, material: DEFAULT_MATERIAL })
  const [active, setActive] = useState(0)
  // False in the served HTML: without JavaScript every chapter must stay readable.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false)
  const [ready, setReady] = useState<'loading' | 'ok' | 'failed'>('loading')
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [material, setMaterial] = useState(DEFAULT_MATERIAL)

  const chooseColor = useCallback((i: number) => {
    setColor(i)
    pick.current.color = SWATCHES[i].hex
  }, [])
  const chooseMaterial = useCallback((i: number) => {
    setMaterial(i)
    pick.current.material = i
  }, [])

  const jumpTo = useCallback((i: number) => {
    const root = rootRef.current
    if (!root) return
    const top = root.getBoundingClientRect().top + window.scrollY
    const span = root.offsetHeight - window.innerHeight
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: top + span * CHAPTERS[i].at, behavior: still ? 'instant' : 'smooth' })
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const pin = pinRef.current
    if (!root || !canvas || !pin) return

    let disposed = false
    let raf = 0
    let visible = true
    const cleanups: (() => void)[] = []
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Scroll progress is measured always, so the copy works without WebGL.
    let target = 0
    let current = 0
    let lastChapter = -2
    const measure = () => {
      const r = root.getBoundingClientRect()
      const span = r.height - window.innerHeight
      target = span > 0 ? clamp01(-r.top / span) : 0
      if (reduced) current = target
      const ch = chapterAt(target)
      if (ch !== lastChapter) {
        lastChapter = ch
        setActive(ch)
      }
      pin.style.setProperty('--p', target.toFixed(4))
      pin.style.setProperty('--iris', String(smooth(0.42, 0.52, target) * (1 - smooth(0.72, 0.8, target))))
    }
    // The site nav sits above the stage, so on first load the pin starts this
    // far down; the hero's foot copy is lifted by it to stay on screen.
    const setOffset = () => {
      const off = root.getBoundingClientRect().top + window.scrollY
      pin.style.setProperty('--tc-off', `${Math.round(Math.min(160, Math.max(0, off)))}px`)
    }
    const onResize = () => {
      setOffset()
      measure()
    }
    setOffset()
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', onResize)
    cleanups.push(() => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', onResize)
    })

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    }, { rootMargin: '200px 0px' })
    io.observe(root)
    cleanups.push(() => io.disconnect())

    const start = async () => {
      const probe = document.createElement('canvas')
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) {
        setReady('failed')
        return
      }
      const [THREE, { SVGLoader }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/loaders/SVGLoader.js'),
      ])
      if (disposed) return
      run(THREE as Three, SVGLoader)
    }

    const run = (
      THREE: Three,
      SVGLoader: typeof import('three/examples/jsm/loaders/SVGLoader.js').SVGLoader,
    ) => {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
      renderer.setClearColor(0x000000, 0)
      renderer.toneMapping = THREE.NeutralToneMapping
      renderer.toneMappingExposure = 1.0
      renderer.outputColorSpace = THREE.SRGBColorSpace

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      const studio = studioScene(THREE)
      const envTex = pmrem.fromScene(studio, 0.02).texture
      studio.traverse((o) => {
        const m = o as THREE_NS.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
          ;(m.material as THREE_NS.Material).dispose()
        }
      })
      scene.environment = envTex
      scene.environmentIntensity = 1

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
      camera.position.set(0, 0, 7.5)

      // The studio does the lighting; these only add a cool rim and the
      // pointer's own light, which leads the tilt (cg-silver-pinewood).
      const key = new THREE.DirectionalLight(0xffffff, 1.1)
      key.position.set(-3, 4, 5)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0x7aa7ff, 0.9)
      rim.position.set(4, -1, -4)
      scene.add(rim)
      const cursorLight = new THREE.PointLight(0xffffff, 1.4, 7.5, 2)
      cursorLight.position.set(0, 0, 2.6)
      scene.add(cursorLight)

      // pivot: pose (position, scale, rotation); spinner: idle spin in Make one.
      const pivot = new THREE.Group()
      const spinner = new THREE.Group()
      pivot.add(spinner)
      scene.add(pivot)

      const shellMat = new THREE.MeshPhysicalMaterial({ color: SWATCHES[DEFAULT_COLOR].hex, ...MATERIALS[DEFAULT_MATERIAL].props })
      const shellColor = new THREE.Color(SWATCHES[DEFAULT_COLOR].hex)
      const tmpColor = new THREE.Color()

      // Three NFC rings that leave the chip while the Tap chapter is on.
      const ringMats: THREE_NS.MeshBasicMaterial[] = []
      const rings: THREE_NS.Mesh[] = []
      const ringGeo = new THREE.RingGeometry(0.96, 1, 96)
      for (let i = 0; i < 3; i++) {
        const m = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
        const r = new THREE.Mesh(ringGeo, m)
        r.rotation.x = -HALF_PI
        ringMats.push(m)
        rings.push(r)
      }

      // The keychain, in millimetres, from the Blender script's PARAMS.
      const kc = buildKeychain(THREE, shellMat)
      const k = 1.7 / P.size
      kc.model.position.y = -P.height / 2
      const wrap = new THREE.Group()
      wrap.add(kc.model)
      wrap.scale.setScalar(k)
      spinner.add(wrap)
      for (const r of rings) {
        r.position.set(0, (P.height / 2) * k + 0.03, 0)
        spinner.add(r)
      }
      // Label anchors in the model's own mm: right edges of top, inlay and base.
      const half = P.size / 2
      const anchors = [
        new THREE.Vector3(half * 0.92, 3.1, 0),
        new THREE.Vector3(P.tagR, 0.9, 0),
        new THREE.Vector3(half * 0.92, 1.1, 0),
      ]
      const anchorParent = kc.model

      // The brand icon goes on top once its traced paths arrive.
      new SVGLoader().load(ICON_URL, (data) => {
        if (disposed) return
        kc.top.add(buildLogo(THREE, SVGLoader, data.paths))
        setReady('ok')
      }, undefined, () => {
        if (!disposed) setReady('ok')
      })

      // Pointer: normalised -1..1 across the pin.
      const mouse = { x: 0, y: 0 }
      const tilt = { x: 0, y: 0 }
      const lightPos = { x: 0, y: 0 }
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1
      }
      window.addEventListener('pointermove', onMove, { passive: true })

      // Drag to turn the keychain in Make one.
      let dragSpin = 0
      let dragId: number | null = null
      let lastX = 0
      const canTurn = () => poseAt(keys, current).spin > 0.999
      const onDown = (e: PointerEvent) => {
        if (dragId !== null || e.button !== 0 || !canTurn()) return
        dragId = e.pointerId
        lastX = e.clientX
      }
      const onDrag = (e: PointerEvent) => {
        if (e.pointerId !== dragId) return
        // The button came up outside the window, so no pointerup arrived.
        if (e.buttons === 0) {
          dragId = null
          return
        }
        if (canTurn()) dragSpin += (e.clientX - lastX) * 0.01
        lastX = e.clientX
      }
      // A touch that turns into a scroll ends in pointercancel, not pointerup.
      const onUp = (e: PointerEvent) => {
        if (e.pointerId === dragId) dragId = null
      }
      canvas.addEventListener('pointerdown', onDown)
      window.addEventListener('pointermove', onDrag, { passive: true })
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)

      // Phones and portrait tablets get the stacked layout (CSS uses the same test).
      const isNarrow = (w: number, h: number) => w < 760 || w / h < 0.9
      let narrow = isNarrow(window.innerWidth, window.innerHeight)
      let keys = poses({ y: [0, 0, 0, 0], s: [1, 1, 0.8, 1], lx: 0 })
      const resize = () => {
        const w = pin.clientWidth
        const h = pin.clientHeight
        narrow = isNarrow(w, h)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 2))
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.fov = narrow ? 38 : 30
        camera.updateProjectionMatrix()
        // World units per pixel at the model's depth, then the free band
        // each chapter leaves between its head copy and its foot copy.
        const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
        const ppu = h / (2 * halfH)
        const pinTop = pin.getBoundingClientRect().top
        const chapters = pin.querySelectorAll<HTMLElement>('.tc-ch')
        // How much of the band the model may fill, per chapter: the tap rings
        // and the exploded stack need more air than the plate alone.
        const fill = [0.84, 0.66, 0.74, 0.8]
        const maxW = [0.36, 0.3, 0.3, 0.3]
        setOffset()
        // The exploded view's labels need this much to the model's right.
        const labelRoom = narrow ? 130 : 270
        const y: number[] = []
        const sz: number[] = []
        for (let i = 0; i < CHAPTERS.length; i++) {
          const el = chapters[i]
          const head = el?.querySelector<HTMLElement>('.tc-ch-head')
          const foot = el?.querySelector<HTMLElement>('.tc-ch-foot')
          const top = (head ? head.getBoundingClientRect().bottom - pinTop : h * 0.3) + Math.max(12, h * 0.02)
          const bottom = (foot ? foot.getBoundingClientRect().top - pinTop : h) - Math.max(16, h * (foot ? 0.02 : 0.07))
          const band = Math.max(120, bottom - top)
          const room = i === 2 ? (narrow ? w - labelRoom - 16 : w - labelRoom * 2) : w
          // The exploded view reads about 1.4 times its plate width across.
          const share = narrow ? (i === 2 ? 0.58 : 0.78) : maxW[i]
          const px = Math.min(band * fill[i], room * share, 560)
          y.push((1 - ((top + bottom) / 2 / h) * 2) * halfH)
          sz.push(px / (1.7 * ppu))
        }
        keys = poses({ y, s: sz, lx: -(labelRoom * (narrow ? 0.42 : 0.45)) / ppu })
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(pin)
      // Chapter copy reflows when Montserrat arrives or lines wrap.
      pin.querySelectorAll('.tc-ch-head, .tc-ch-foot').forEach(el => ro.observe(el))
      document.fonts?.ready.then(() => {
        if (!disposed) resize()
      })

      const v3 = new THREE.Vector3()
      let last = performance.now()
      let spin = 0
      const t0 = last

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        if (!visible || document.hidden) {
          last = now
          return
        }
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        const t = (now - t0) / 1000
        // Frame-rate independent easing (the vault's 0.05/frame at 60 fps).
        const f = (rate: number) => 1 - Math.pow(1 - rate, dt * 60)

        if (!reduced) current += (target - current) * f(0.09)
        const p = poseAt(keys, current)

        if (!reduced) {
          tilt.x += (mouse.x - tilt.x) * f(0.05)
          tilt.y += (mouse.y - tilt.y) * f(0.05)
        }
        lightPos.x += (mouse.x - lightPos.x) * f(0.5)
        lightPos.y += (mouse.y - lightPos.y) * f(0.5)
        cursorLight.position.set(lightPos.x * 3.2, -lightPos.y * 2, 2.6)

        const bob = reduced ? 0 : Math.sin(t * 1.5) * 0.05
        pivot.position.set(p.x, p.y + bob, 0)
        pivot.scale.setScalar(p.s)
        pivot.rotation.set(p.rx - tilt.y * 0.08, p.ry + tilt.x * 0.25, p.rz)

        // The model turns only while Make one is fully there. Whole turns are dropped,
        // so scrolling back eases out at most half a turn, not all of them.
        const turn = clamp01(p.spin)
        if (turn > 0.999) {
          if (!reduced) spin += dt * 0.35
          spin -= Math.round((spin + dragSpin) / (Math.PI * 2)) * Math.PI * 2
        }
        spinner.rotation.y = (spin + dragSpin) * turn

        // Explode: inlay up one gap, top shell and icon up two.
        const ex = ease(clamp01(p.explode))
        kc.tag.position.y = P.gap * ex
        kc.top.position.y = P.gap * 2 * ex

        // Colour: picks in the Make one chapter are the reader's.
        tmpColor.set(pick.current.color)
        shellColor.lerp(tmpColor, f(0.12))
        shellMat.color.copy(shellColor)
        const mp = MATERIALS[pick.current.material].props
        shellMat.roughness += (mp.roughness - shellMat.roughness) * f(0.12)
        shellMat.metalness += (mp.metalness - shellMat.metalness) * f(0.12)
        shellMat.clearcoat += (mp.clearcoat - shellMat.clearcoat) * f(0.12)
        shellMat.clearcoatRoughness += (mp.clearcoatRoughness - shellMat.clearcoatRoughness) * f(0.12)

        for (let i = 0; i < 3; i++) {
          const phase = reduced ? 0.35 + i * 0.2 : ((t * 0.55 + i / 3) % 1)
          const s = 0.35 + phase * 1.5
          rings[i].scale.setScalar(s)
          ringMats[i].opacity = p.rings * (1 - phase) * 0.45
          rings[i].visible = ringMats[i].opacity > 0.002
        }

        renderer.render(scene, camera)

        // Layer labels follow their anchors once the model is apart.
        const w = pin.clientWidth
        const h = pin.clientHeight
        const show = smooth(0.55, 0.85, ex)
        for (let i = 0; i < anchors.length; i++) {
          const el = labelRefs.current[i]
          if (!el) continue
          const lift = i === 0 ? P.gap * 2 * ex : i === 1 ? P.gap * ex : 0
          v3.copy(anchors[i])
          v3.y += lift
          anchorParent.localToWorld(v3)
          v3.project(camera)
          const x = (v3.x * 0.5 + 0.5) * w
          const y = (-v3.y * 0.5 + 0.5) * h
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
          el.style.opacity = show.toFixed(3)
        }
      }
      raf = requestAnimationFrame(frame)

      cleanups.push(() => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointermove', onDrag)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        canvas.removeEventListener('pointerdown', onDown)
        scene.traverse((o) => {
          const m = o as THREE_NS.Mesh
          if (m.isMesh) {
            m.geometry.dispose()
            const mats = Array.isArray(m.material) ? m.material : [m.material]
            mats.forEach(x => x.dispose())
          }
        })
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
      })
    }

    start().catch(() => {
      if (!disposed) setReady('failed')
    })

    return () => {
      disposed = true
      cleanups.forEach(c => c())
    }
  }, [])

  const LABELS = [
    { k: 'Top shell', v: '1.8 mm · raised TapCraft icon' },
    { k: 'NTAG215 inlay', v: '25 mm · six-loop copper coil' },
    { k: 'Base', v: '2.2 mm · pocket that seats the chip' },
  ]

  return (
    <section ref={rootRef} className="tc-stage" aria-label="The TapCraft keychain in 3D">
      <div ref={pinRef} className="tc-pin" data-ready={ready}>
        <div className="tc-iris" aria-hidden="true" />
        <canvas ref={canvasRef} className="tc-canvas" aria-hidden="true" />
        {ready === 'failed' ? <div className="tc-fallback">{fallback}</div> : null}
        <noscript><div className="tc-fallback">{fallback}</div></noscript>

        <div className="tc-labels" aria-hidden="true">
          {LABELS.map((l, i) => (
            <div key={l.k} ref={el => { labelRefs.current[i] = el }} className="tc-label" style={{ opacity: 0 }}>
              <span className="tc-label-dot" />
              <span className="tc-label-text">
                <b>{l.k}</b>
                <span>{l.v}</span>
              </span>
            </div>
          ))}
        </div>

        {children.map((c, i) => (
          <div key={CHAPTERS[i].id} className={`tc-ch tc-ch-${CHAPTERS[i].id}`} data-on={active === i ? '' : undefined} inert={hydrated && active !== i}>
            {c}
            {CHAPTERS[i].id === 'make' ? (
              <div className="tc-ch-foot">
                <div className="tc-picker tc-fade" style={{ ['--i' as string]: 2 }}>
                  <div className="tc-picker-row" role="radiogroup" aria-label="Colour">
                    {SWATCHES.map((s, si) => (
                      <button
                        key={s.hex}
                        type="button"
                        role="radio"
                        aria-checked={color === si}
                        aria-label={s.name}
                        title={s.name}
                        tabIndex={active === i ? 0 : -1}
                        className="tc-swatch"
                        style={{ ['--sw' as string]: s.hex }}
                        onClick={() => chooseColor(si)}
                      />
                    ))}
                  </div>
                  <div className="tc-picker-name">{SWATCHES[color].name} <span>{SWATCHES[color].hex}</span></div>
                  <div className="tc-picker-row" role="radiogroup" aria-label="Material">
                    {MATERIALS.map((m, mi) => (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={material === mi}
                        tabIndex={active === i ? 0 : -1}
                        className="tc-chip"
                        onClick={() => chooseMaterial(mi)}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ))}

        <nav className="tc-rail" aria-label="Keychain chapters">
          {CHAPTERS.map((c, i) => (
            <button key={c.id} type="button" className="tc-rail-item" data-on={active === i ? '' : undefined} onClick={() => jumpTo(i)}>
              <span className="tc-rail-num">0{i + 1}</span>
              <span className="tc-rail-label">{c.label}</span>
            </button>
          ))}
        </nav>

      </div>
    </section>
  )
}

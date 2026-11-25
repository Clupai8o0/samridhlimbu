'use client'

/*
 * The TapCraft scroll stage: one WebGL canvas pinned for four viewport heights
 * while the copy changes over it. The model is the real keychain from the B2B
 * rebuild (hero-keychain-tc.glb, made by a 510-line Blender script); this page
 * only moves its layers apart and recolours its shells.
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

import { useCallback, useEffect, useRef, useState } from 'react'
import type * as THREE_NS from 'three'

type Three = typeof THREE_NS

const MODEL_URL = '/projects/tapcraft/3d/keychain-tc.glb'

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

function poses(narrow: boolean): { at: number; p: Pose }[] {
  const side = narrow ? 0 : 1
  const hero: Pose = { rx: HALF_PI - 0.42, ry: -0.55, rz: 0.12, x: 1.0 * side, y: narrow ? 0.75 : 0, s: narrow ? 0.92 : 1.2, explode: 0, rings: 0, spin: 0 }
  const tap: Pose = { rx: HALF_PI - 0.08, ry: 0.05, rz: 0, x: 1.0 * side, y: narrow ? 0.7 : 0.05, s: narrow ? 1.0 : 0.95, explode: 0, rings: 1, spin: 0 }
  const layers: Pose = { rx: 0.62, ry: -0.7, rz: 0, x: 0.75 * side - (narrow ? 0.25 : 0), y: narrow ? 0.55 : -0.05, s: narrow ? 0.95 : 0.95, explode: 1, rings: 0, spin: 0 }
  const make: Pose = { rx: HALF_PI - 0.3, ry: -0.3, rz: 0.05, x: 1.2 * side, y: narrow ? 0.85 : 0, s: narrow ? 0.95 : 1.0, explode: 0, rings: 0, spin: 1 }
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

export function KeychainStage({ fallback, children }: { fallback: React.ReactNode; children: React.ReactNode[] })
{
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])
  const pinRef = useRef<HTMLDivElement>(null)
  const pick = useRef({ color: SWATCHES[0].hex as string, material: 0 })
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState<'loading' | 'ok' | 'failed'>('loading')
  const [color, setColor] = useState(0)
  const [material, setMaterial] = useState(0)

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
    window.scrollTo({ top: top + span * CHAPTERS[i].at, behavior: 'smooth' })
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
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    cleanups.push(() => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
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
      const [THREE, { GLTFLoader }, { DRACOLoader }, { RoomEnvironment }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/loaders/GLTFLoader.js'),
        import('three/examples/jsm/loaders/DRACOLoader.js'),
        import('three/examples/jsm/environments/RoomEnvironment.js'),
      ])
      if (disposed) return
      run(THREE as Three, GLTFLoader, DRACOLoader, RoomEnvironment)
    }

    const run = (
      THREE: Three,
      GLTFLoader: typeof import('three/examples/jsm/loaders/GLTFLoader.js').GLTFLoader,
      DRACOLoader: typeof import('three/examples/jsm/loaders/DRACOLoader.js').DRACOLoader,
      RoomEnvironment: typeof import('three/examples/jsm/environments/RoomEnvironment.js').RoomEnvironment,
    ) => {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
      renderer.setClearColor(0x000000, 0)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 0.9
      renderer.outputColorSpace = THREE.SRGBColorSpace

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex
      scene.environmentIntensity = 0.35

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
      camera.position.set(0, 0, 7.5)

      const key = new THREE.DirectionalLight(0xffffff, 1.6)
      key.position.set(-3, 4, 5)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0x7aa7ff, 1.1)
      rim.position.set(4, -1, -4)
      scene.add(rim)
      const cursorLight = new THREE.PointLight(0xffffff, 2.2, 7.5, 2)
      cursorLight.position.set(0, 0, 2.6)
      scene.add(cursorLight)

      // pivot: pose (position, scale, rotation); spinner: idle spin in Make one.
      const pivot = new THREE.Group()
      const spinner = new THREE.Group()
      pivot.add(spinner)
      scene.add(pivot)

      const shellMat = new THREE.MeshPhysicalMaterial({ color: SWATCHES[0].hex, roughness: 0.5, metalness: 0.1 })
      const shellColor = new THREE.Color(SWATCHES[0].hex)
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

      // Layer groups, so the explode can move them apart in the model's own Y.
      const layers = { top: [] as THREE_NS.Object3D[], tag: [] as THREE_NS.Object3D[] }
      const base = new Map<THREE_NS.Object3D, number>()
      const anchors: THREE_NS.Vector3[] = []
      let gap = 0
      let model: THREE_NS.Object3D | null = null
      let anchorParent: THREE_NS.Object3D | null = null

      const draco = new DRACOLoader()
      draco.setDecoderPath('/draco/')
      const loader = new GLTFLoader()
      loader.setDRACOLoader(draco)
      cleanups.push(() => draco.dispose())
      loader.load(MODEL_URL, (gltf) => {
        if (disposed) {
          gltf.scene.traverse((o) => {
            const m = o as THREE_NS.Mesh
            if (m.isMesh) {
              m.geometry.dispose()
            }
          })
          return
        }
        model = gltf.scene
        model.traverse((o) => {
          const n = o.name
          if (n === 'TopShell' || n === 'TC_Relief' || n === 'Infinity_Relief' || n === 'KeyRing') {
            layers.top.push(o)
          } else if (n.startsWith('Antenna') || n === 'NTAGChip' || n === 'NTAGSubstrate') {
            layers.tag.push(o)
          }
          if ((n === 'TopShell' || n === 'BaseShell') && (o as THREE_NS.Mesh).isMesh) {
            (o as THREE_NS.Mesh).material = shellMat
          }
          base.set(o, o.position.y)
        })
        // Frame by the model's own box (the cg-offficestud trick): 40 mm plate -> 1.7 units.
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const centre = box.getCenter(new THREE.Vector3())
        const k = 1.7 / Math.max(size.x, size.z)
        model.position.sub(centre)
        const wrap = new THREE.Group()
        wrap.add(model)
        wrap.scale.setScalar(k)
        spinner.add(wrap)
        for (const r of rings) {
          r.position.set(0, (box.max.y - centre.y) * k + 0.02, 0)
          spinner.add(r)
        }
        gap = 0.011 // metres, before scaling: 11 mm between layers when exploded
        // Label anchors in the model's own metres: right edges of top, inlay and base.
        const half = size.x / 2
        anchors.push(
          new THREE.Vector3(half * 0.92, 0.0031, 0),
          new THREE.Vector3(0.0125, 0.0009, 0),
          new THREE.Vector3(half * 0.92, 0.0011, 0),
        )
        anchorParent = model
        setReady('ok')
        draco.dispose()
      }, undefined, () => {
        if (!disposed) setReady('failed')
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
      let dragging = false
      let lastX = 0
      const onDown = (e: PointerEvent) => {
        dragging = true
        lastX = e.clientX
      }
      const onDrag = (e: PointerEvent) => {
        if (!dragging) return
        dragSpin += (e.clientX - lastX) * 0.01
        lastX = e.clientX
      }
      const onUp = () => {
        dragging = false
      }
      canvas.addEventListener('pointerdown', onDown)
      window.addEventListener('pointermove', onDrag, { passive: true })
      window.addEventListener('pointerup', onUp)

      // Phones and portrait tablets get the stacked layout (CSS uses the same test).
      const isNarrow = (w: number, h: number) => w < 760 || w / h < 0.9
      let narrow = isNarrow(window.innerWidth, window.innerHeight)
      let keys = poses(narrow)
      const resize = () => {
        const w = pin.clientWidth
        const h = pin.clientHeight
        narrow = isNarrow(w, h)
        keys = poses(narrow)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 2))
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.fov = narrow ? 38 : 30
        camera.updateProjectionMatrix()
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(pin)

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

        if (!reduced) spin += dt * 0.35 * p.spin
        spinner.rotation.y = spin + dragSpin * clamp01(p.spin)

        // Explode: inlay up one gap, top shell up two.
        const ex = ease(clamp01(p.explode))
        for (const o of layers.tag) o.position.y = (base.get(o) ?? 0) + gap * ex
        for (const o of layers.top) o.position.y = (base.get(o) ?? 0) + gap * 2 * ex

        // Colour: scroll picks in the Make one chapter are the user's.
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
        if (anchorParent) {
          const w = pin.clientWidth
          const h = pin.clientHeight
          const show = smooth(0.55, 0.85, ex)
          for (let i = 0; i < anchors.length; i++) {
            const el = labelRefs.current[i]
            if (!el) continue
            const lift = i === 0 ? gap * 2 * ex : i === 1 ? gap * ex : 0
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
      }
      raf = requestAnimationFrame(frame)

      cleanups.push(() => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointermove', onDrag)
        window.removeEventListener('pointerup', onUp)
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
    { k: 'Top shell', v: '1.8 mm · raised TC and ∞' },
    { k: 'NTAG215 inlay', v: '25 mm · six-loop copper coil' },
    { k: 'Base', v: '2.2 mm · pocket that seats the chip' },
  ]

  return (
    <section ref={rootRef} className="tc-stage" aria-label="The TapCraft keychain in 3D">
      <div ref={pinRef} className="tc-pin" data-ready={ready}>
        <div className="tc-iris" aria-hidden="true" />
        <canvas ref={canvasRef} className="tc-canvas" aria-hidden="true" />
        {ready === 'failed' ? <div className="tc-fallback">{fallback}</div> : null}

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
          <div key={CHAPTERS[i].id} className={`tc-ch tc-ch-${CHAPTERS[i].id}`} data-on={active === i ? '' : undefined} inert={active !== i}>
            {c}
            {CHAPTERS[i].id === 'make' ? (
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

        <div className="tc-hint" data-hidden={active === 0 ? undefined : ''} aria-hidden="true">scroll</div>
      </div>
    </section>
  )
}

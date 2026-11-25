'use client'

import Image from 'next/image'
import { useRef } from 'react'

// A generated 3D illustration in a card that leans toward the pointer
// (cg-3d-card-hover-effect-css, done with two CSS variables). The image
// drifts the other way a little, so it reads as depth, not a flat tilt.
export function TiltArt({ src, alt, tag, priority = false }: { src: string; alt: string; tag?: string; priority?: boolean })
{
  const ref = useRef<HTMLElement>(null)

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`)
    el.style.setProperty('--tx', `${(-x * 2.5).toFixed(2)}%`)
    el.style.setProperty('--ty', `${(-y * 2.5).toFixed(2)}%`)
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
  }
  const onLeave = () => {
    const el = ref.current
    if (!el) return
    for (const k of ['--rx', '--ry', '--tx', '--ty', '--gx', '--gy']) el.style.removeProperty(k)
  }

  return (
    <figure ref={ref} className="tc-art" onPointerMove={onMove} onPointerLeave={onLeave}>
      <Image src={src} alt={alt} width={1152} height={864} sizes="(max-width: 859px) 100vw, 460px" preload={priority} />
      {tag ? <figcaption className="tc-art-tag">{tag}</figcaption> : null}
    </figure>
  )
}

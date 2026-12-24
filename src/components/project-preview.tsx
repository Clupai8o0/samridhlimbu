'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './project-preview.module.css'

const GAP = 24
const MARGIN = 16
const MAX_WIDTH = 320
// Narrower than this beside the content, the picture is too small to be useful.
const MIN_WIDTH = 200
const OPEN_DELAY = 80

interface Props {
  /** Archive or project slug -> preview image, from projectCovers(). */
  covers: Record<string, string>
}

interface Shown {
  el: Element
  src: string
  path: string
}

// One state for both, so closing one link's preview can never close the next one's.
interface View extends Shown {
  open: boolean
}

const closed = (v: View | null) => (v?.open ? { ...v, open: false } : v)

// The link (or whole archive row) under the pointer that has a picture to show.
function findTarget(node: EventTarget | null, covers: Props['covers'], path: string): Shown | null {
  if (!(node instanceof Element)) {
    return null
  }
  const row = node.closest('[data-preview-row]')
  const link = row ? row.querySelector('a[href^="/projects/"]') : node.closest('a[href^="/projects/"]')
  const href = link?.getAttribute('href')
  // Cards that already show their cover need no preview.
  if (!link || !href || link.querySelector('img')) {
    return null
  }
  const key = href.slice('/projects/'.length)
  const slug = key.split(/[?#]/)[0]
  const src = covers[key] ?? covers[slug]
  if (!src || path === `/projects/${slug}`) {
    return null
  }
  return { el: row ?? link, src, path }
}

// Beside a full-width row when the page margin has room, so no text is covered;
// otherwise under the link, or over it near the bottom of the screen.
function place(el: Element, box: HTMLElement, glide: boolean) {
  const r = el.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const room = vw - r.right - GAP - MARGIN
  const beside = r.width > 400 && room >= MIN_WIDTH
  const width = Math.min(MAX_WIDTH, beside ? room : vw - MARGIN * 2)
  const height = width / 1.6

  let x = r.right + GAP
  let y = r.top + r.height / 2 - height / 2
  if (!beside) {
    x = r.width > 400 ? r.right - width : r.left
    y = r.bottom + 8
    if (y + height > vh - MARGIN) {
      y = r.top - 8 - height
    }
  }
  x = Math.max(MARGIN, Math.min(x, vw - width - MARGIN))
  y = Math.max(MARGIN, Math.min(y, vh - height - MARGIN))

  box.style.setProperty('--move', glide ? '220ms' : '0ms')
  box.style.width = `${width}px`
  box.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
}

/**
 * Shows a project's cover while its link is hovered or focused by keyboard.
 * Mounted once in the root layout; it finds /projects/<slug> links itself, so
 * pages add nothing. Put data-preview-row on a row to make all of it the trigger.
 */
export function ProjectPreview({ covers }: Props) {
  const pathname = usePathname()
  const boxRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  // Last real mouse position. A ref, so it survives navigation.
  const mouse = useRef<{ x: number; y: number } | null>(null)
  const [view, setView] = useState<View | null>(null)
  // A preview belongs to the page it opened on, so navigating closes it.
  const el = view?.el
  const visible = !!view?.open && view.path === pathname

  useEffect(() => {
    let current: Element | null = null
    let isOpen = false
    let byFocus = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const aim = (next: Shown | null) => {
      if ((next?.el ?? null) === current) {
        return
      }
      current = next?.el ?? null
      clearTimeout(timer)
      if (!next) {
        isOpen = false
        setView(closed)
        return
      }
      const show = () => {
        isOpen = true
        setView({ ...next, open: true })
      }
      if (isOpen) {
        show()
      } else {
        timer = setTimeout(show, OPEN_DELAY)
      }
    }

    const onOver = (e: PointerEvent) => {
      // Tabbing scrolls the page under a resting mouse, and the browser reports
      // that as a hover. The focused link keeps the preview until onMove.
      if (e.pointerType === 'mouse' && !byFocus) {
        aim(findTarget(e.target, covers, pathname))
      }
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        return
      }
      const last = mouse.current
      mouse.current = { x: e.clientX, y: e.clientY }
      if (byFocus && last && (last.x !== e.clientX || last.y !== e.clientY)) {
        byFocus = false
        aim(findTarget(e.target, covers, pathname))
      }
    }
    const onLeave = () => aim(null)
    const onBlur = () => {
      if (byFocus) {
        byFocus = false
        aim(null)
      }
    }
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.matches(':focus-visible')) {
        const next = findTarget(e.target, covers, pathname)
        byFocus = !!next
        aim(next)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // `current` stays, so it only comes back after leaving the link.
        clearTimeout(timer)
        isOpen = false
        setView(closed)
      }
    }

    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      // Or coming back to this path would reopen it on an element that is gone.
      setView(closed)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
      document.removeEventListener('keydown', onKey)
    }
  }, [covers, pathname])

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!visible || !el?.isConnected || !box) {
      wasOpen.current = false
      return
    }
    place(el, box, wasOpen.current)
    wasOpen.current = true

    const follow = () => {
      const r = el.getBoundingClientRect()
      if (!el.isConnected || r.bottom < 0 || r.top > window.innerHeight) {
        // The pointer may already be on another link whose preview is about to render.
        setView(v => (v?.el === el ? closed(v) : v))
      } else {
        place(el, box, false)
      }
    }
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
    }
  }, [visible, el])

  if (!view) {
    return null
  }

  return (
    <div ref={boxRef} className={styles.box} data-open={visible || undefined} aria-hidden="true">
      <div className={styles.frame}>
        <Image
          key={view.src}
          src={view.src}
          alt=""
          fill
          sizes={`${MAX_WIDTH}px`}
          loading="eager"
          className={styles.img}
          onLoad={e => e.currentTarget.setAttribute('data-loaded', '')}
        />
      </div>
    </div>
  )
}

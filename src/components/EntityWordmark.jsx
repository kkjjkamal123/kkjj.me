import { useEffect, useRef } from 'react'
import { useAnimations } from './AnimationContext'

// The ENTITY wordmark as a particle field. Particles burst out of the
// logo mark (the canvas's left edge), spring into the letters, shimmer
// under a sweeping light, scatter away from the pointer and explode on
// click. With animations off it is plain text.
export default function EntityWordmark({ start, text = 'ENTITY' }) {
  const { animationsEnabled } = useAnimations()
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const startRef = useRef(start)
  startRef.current = start

  useEffect(() => {
    if (!animationsEnabled) return
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const PAD = 64
    let W = 0, H = 0, parts = [], raf = 0, visible = false, t0 = 0, armed = false
    let waves = []
    const mouse = { x: -1e4, y: -1e4 }
    let sparkle = '#fff'

    function build() {
      const font = Math.min(Math.max(wrap.clientWidth * 0.36, 64), 176)
      const off = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      off.font = `400 ${font}px Anton, 'Arial Narrow', sans-serif`
      const m = off.measureText(text)
      const tw = Math.ceil(m.width), asc = Math.ceil(m.actualBoundingBoxAscent), desc = Math.ceil(m.actualBoundingBoxDescent)
      W = wrap.clientWidth
      H = asc + desc + PAD * 2
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      off.canvas.width = tw + 4
      off.canvas.height = asc + desc + 4
      off.font = `400 ${font}px Anton, 'Arial Narrow', sans-serif`
      off.fillStyle = '#fff'
      off.fillText(text, 2, asc + 2)
      const data = off.getImageData(0, 0, off.canvas.width, off.canvas.height).data
      const step = font > 120 ? 3 : 2
      const homes = []
      for (let y = 0; y < off.canvas.height; y += step)
        for (let x = 0; x < off.canvas.width; x += step)
          if (data[(y * off.canvas.width + x) * 4 + 3] > 140) homes.push([x + 2, y + PAD - 2])

      sparkle = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#fff'
      const old = parts
      parts = homes.map(([hx, hy], i) => {
        const p = old[i]
        const u = hx / tw
        return {
          hx, hy,
          // Fresh particles start inside the mark; on resize they keep their place.
          x: p ? p.x : -10 + Math.random() * 6, y: p ? p.y : H / 2 + (Math.random() - 0.5) * 20,
          // Sprayed out of the mark so they arc in, not slide in.
          vx: p ? p.vx : 6 + Math.random() * 14, vy: p ? p.vy : (Math.random() - 0.5) * 18,
          delay: p ? 0 : u * 1.1 + Math.random() * 0.3,
          free: 0,
          tw: Math.random() * 6.28,
          size: step === 3 ? 2.1 : 1.5,
          // Cobalt to violet across the word, with the odd white spark.
          c: Math.random() < 0.06 ? null : `hsl(${222 + u * 36} 100% ${62 + Math.random() * 10}%)`,
        }
      })
    }

    function frame(now) {
      raf = 0
      if (!visible) return
      if (!startRef.current || !armed) { raf = requestAnimationFrame(frame); return }
      if (!t0) t0 = now
      const t = (now - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      // A band of light that crosses the word every 4.5 s.
      const sweep = ((t % 4.5) / 4.5) * (W + 400) - 200
      for (const p of parts) {
        if (t < p.delay) continue
        // Free flight after a click; a softer spring while arriving.
        const k = t < p.free ? 0 : t < p.delay + 1 ? 0.035 : 0.06
        let ax = (p.hx - p.x) * k, ay = (p.hy - p.y) * k
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 6400) {
          const f = (1 - d2 / 6400) * 6 / (Math.sqrt(d2) + 1)
          ax += dx * f; ay += dy * f
        }
        const damp = t < p.free ? 0.93 : 0.84
        p.vx = (p.vx + ax) * damp
        p.vy = (p.vy + ay) * damp
        p.x += p.vx
        p.y += p.vy
        const glow = Math.max(0, 1 - Math.abs(p.x - sweep) / 60)
        const twinkle = 0.8 + 0.2 * Math.sin(t * 3 + p.tw)
        ctx.globalAlpha = Math.min(1, (t - p.delay) * 3) * Math.min(1, twinkle + glow)
        ctx.fillStyle = glow > 0.6 || !p.c ? sparkle : p.c
        const s = p.size + glow * 1.2
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s)
      }
      // Shockwave rings from clicks.
      waves = waves.filter((w) => t - w.t < 0.8)
      for (const w of waves) {
        const k = (t - w.t) / 0.8
        ctx.globalAlpha = (1 - k) * 0.8
        ctx.strokeStyle = '#4d84ff'
        ctx.lineWidth = 2 * (1 - k) + 0.5
        ctx.beginPath()
        ctx.arc(w.x, w.y, 10 + k * 220, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }

    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame) }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onLeave = () => { mouse.x = mouse.y = -1e4 }
    const onClick = (e) => {
      onMove(e)
      if (!t0) return
      const t = (performance.now() - t0) / 1000
      waves.push({ x: mouse.x, y: mouse.y, t })
      for (const p of parts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) + 1
        const f = (8 + Math.random() * 10) * Math.min(1, 160 / d + 0.3)
        p.vx += (dx / d) * f
        p.vy += (dy / d) * f
        p.free = t + 0.35 + Math.random() * 0.25
      }
    }

    // The intro waits until the word is half on screen, so it is seen.
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (en.intersectionRatio >= 0.5) armed = true
      kick()
    }, { threshold: [0, 0.5] })
    const ro = new ResizeObserver(() => build())
    let alive = true
    // Anton must be loaded or the particles would trace the fallback font.
    document.fonts.load("400 100px Anton").catch(() => {}).then(() => {
      if (!alive) return
      build()
      ro.observe(wrap)
      io.observe(canvas)
      kick()
    })
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerdown', onClick)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onClick)
    }
  }, [animationsEnabled, text])

  return (
    <div ref={wrapRef} style={{ width: '100%' }}>
      <h2 className={animationsEnabled ? 'sr-only' : 'mega'} style={animationsEnabled ? undefined : { fontSize: 'clamp(4rem, 14vw, 11rem)' }}>
        {text}
      </h2>
      {animationsEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" data-cursor="Click" style={{ display: 'block', width: '100%', margin: '-64px 0', touchAction: 'pan-y' }} />
      )}
    </div>
  )
}

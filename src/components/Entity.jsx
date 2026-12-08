import { useEffect, useRef, useState } from 'react'
import { m, useInView } from 'framer-motion'
import Orbs from './Orbs'
import { useAnimations } from './AnimationContext'
import { E_MARK, BENCH_MARK, SHIELD_MARK, CHAT_MARK, ACUITY_MARK } from '../lib/entity-marks'

const APPS = [
  {
    name: 'ENTITY Chat',
    meta: 'Android · v3.7.1',
    mark: 'chat',
    blurb: 'A fully offline LLM assistant that tunes itself to the phone’s Arm CPU.',
    proof: '47% faster than Arm’s reference app · fix merged into llama.cpp',
    href: 'https://kkjjkamal123.github.io/ENTITY-WEB/',
    span: 6, spanMd: 3,
  },
  {
    name: 'ENTITY Bench',
    meta: 'Android · v2.2.2',
    mark: 'bench',
    blurb: 'The same three-arm ablation as a standalone tool, so any arm64 phone can reproduce the results.',
    proof: 'Results stay on the phone; sharing is opt-in',
    href: 'https://kkjjkamal123.github.io/ENTITY-WEB/apps/',
    span: 6, spanMd: 3,
  },
  {
    name: 'ENTITY Shield',
    meta: 'Android · v0.5.4 beta',
    mark: 'shield',
    blurb: 'Phishing, scam and threat detection that runs on the phone, with an isolated link sandbox.',
    proof: '96.7% accuracy on 1,200 unseen SMS · 93% of live phishing sites caught',
    href: 'https://github.com/kkjjkamal123/ENTITY-Shield',
    span: 4, spanMd: 3,
  },
  {
    name: 'ENTITY Voice',
    meta: 'macOS · v1.3',
    mark: 'voice',
    blurb: 'Hands-free voice control for the Mac. Commands start while you’re still speaking.',
    proof: 'Speech and LLM run on-device · 134 test cases',
    href: 'https://github.com/kkjjkamal123/ENTITY-Voice',
    span: 4, spanMd: 3,
  },
  {
    name: 'Acuity',
    by: true,
    meta: 'Python',
    mark: 'acuity',
    blurb: 'An eye exam for multimodal AI: how small, dense or faint a document can get before a vision model stops reading it.',
    proof: 'Innodata AI Hackathon 2026',
    href: 'https://github.com/kkjjkamal123/acuity',
    span: 4, spanMd: 6,
  },
]

const LETTERS = 'NTITY'
const NOISE_ON = [0.25, 0.45, 0.65, 0.85, 1]
const NOISE_OFF = [0.35, 0.25, 0.14, 0.05, 0]
// Scramble glyphs close in width to the letter they stand in for, so none spills over its slot.
const SCRAMBLE = { I: 'I1!|', wide: 'ABDEFHKLNPRSUVXZ#' }
const E_ON = new Set(E_MARK.cells.map(([x, y]) => `${x},${y}`))
const E_BOX = Array.from({ length: E_MARK.w * E_MARK.h }, (_, i) => {
  const x = i % E_MARK.w, y = (i / E_MARK.w) | 0
  return { x, y, on: E_ON.has(`${x},${y}`) }
})

// The wordmark: the pixel E is its first letter, NTITY sits on its middle.
// Intro ("resolve"), once, when `on` first turns true: pixel noise in the
// E's box settles into the E over five frames, then each letter of NTITY
// scrambles and lands. Frames are written straight to the DOM, no renders.
function EntityLockup({ on, run }) {
  const { animationsEnabled } = useAnimations()
  const svgRef = useRef(null)
  const wordRef = useRef(null)
  const played = useRef(false)

  useEffect(() => {
    if (!on || played.current) return
    played.current = true
    const rects = [...svgRef.current.children]
    const letters = [...wordRef.current.children]
    const settle = () => {
      rects.forEach((r, i) => { r.style.opacity = E_BOX[i].on ? 1 : 0 })
      letters.forEach((l, i) => { l.textContent = LETTERS[i]; l.style.opacity = 1; l.style.width = '' })
    }
    if (!animationsEnabled) return settle()
    letters.forEach((l) => { l.style.opacity = 0 }) // hidden until its scramble, on a replay too

    const timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))
    NOISE_ON.forEach((p, f) => at(150 + f * 75, () => {
      rects.forEach((r, i) => { r.style.opacity = Math.random() < (E_BOX[i].on ? p : NOISE_OFF[f]) ? 1 : 0 })
    }))
    // Pin each letter's width so the scramble can't shift the ones after it.
    letters.forEach((l) => { l.style.width = `${l.getBoundingClientRect().width}px` })
    letters.forEach((l, i) => {
      const t = 150 + NOISE_ON.length * 75 + i * 70
      for (let k = 0; k < 6; k++) at(t + k * 45, () => { const pool = SCRAMBLE[LETTERS[i] === 'I' ? 'I' : 'wide']; l.style.opacity = 1; l.textContent = pool[(Math.random() * pool.length) | 0] })
      at(t + 6 * 45, () => { l.textContent = LETTERS[i]; l.style.width = '' })
    })
    // Cleanup lands the final frame; clearing `played` lets a replay (a new `run`)
    // or StrictMode's re-run play it again.
    return () => { timers.forEach(clearTimeout); settle(); played.current = false }
  }, [on, animationsEnabled, run])

  return (
    <h2 style={{ '--h': 'clamp(84px, 13vw, 160px)', display: 'flex', alignItems: 'center', margin: 0 }}>
      <span className="sr-only">ENTITY</span>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${E_MARK.w} ${E_MARK.h}`}
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden="true"
        style={{ display: 'block', flexShrink: 0, height: 'var(--h)', width: 'auto' }}
      >
        {E_BOX.map(({ x, y }) => <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" style={{ opacity: 0 }} />)}
      </svg>
      <span ref={wordRef} aria-hidden="true" style={{ display: 'inline-flex', fontSize: 'calc(var(--h) * 0.5)', fontWeight: 700, letterSpacing: '0.3em', lineHeight: 1, marginLeft: '0.3em' }}>
        {[...LETTERS].map((c, i) => <span key={i} style={{ display: 'inline-block', textAlign: 'center', opacity: 0 }}>{c}</span>)}
      </span>
    </h2>
  )
}

function PathMark({ mark, height }) {
  return (
    <svg viewBox={`0 0 ${mark.w} ${mark.h}`} height={height} width={(height * mark.w) / mark.h} shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      <path d={mark.d} />
    </svg>
  )
}

function AppIcon({ mark }) {
  if (mark === 'voice') {
    return <img src="/img/entity/voice.png" alt="" width="52" height="52" loading="lazy" style={{ display: 'block', flexShrink: 0 }} />
  }
  return (
    <span style={{ width: 52, height: 52, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}>
      <PathMark mark={{ bench: BENCH_MARK, shield: SHIELD_MARK, chat: CHAT_MARK, acuity: ACUITY_MARK }[mark]} height={mark === 'acuity' ? 36 : 32} />
    </span>
  )
}

function AppCard({ app, index, inView }) {
  return (
    <m.div
      className="reveal"
      initial={{ '--reveal': 0, y: 12 }}
      animate={inView ? { '--reveal': 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.05, ease: [0.23, 1, 0.32, 1] }}
      style={{ '--span': app.span, '--span-md': app.spanMd }}
    >
      <a
        href={app.href}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="Open"
        className="glass ent-card"
        style={{ padding: 'clamp(1.25rem, 2.2vw, 1.75rem)', height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <AppIcon mark={app.mark} />
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, letterSpacing: '0.01em', lineHeight: 1.2 }}>
              {app.name}
              {app.by && <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}> by ENTITY</span>}
            </h3>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '0.66rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '0.3rem' }}>
              {app.meta}
            </div>
          </div>
          <svg className="ent-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ marginLeft: 'auto', alignSelf: 'flex-start', color: 'var(--text-dim)', flexShrink: 0 }}>
            <path d="M7 17L17 7M17 7H7M17 7V17" />
          </svg>
        </div>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>{app.blurb}</p>
        <div style={{ marginTop: 'auto', paddingTop: '0.85rem', borderTop: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: '0.68rem', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
          {app.proof}
        </div>
      </a>
    </m.div>
  )
}

export default function Entity() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const { animationsEnabled } = useAnimations()
  const [run, setRun] = useState(0)

  return (
    <section id="entity" ref={ref} className="cv-auto" style={{ padding: 'clamp(5rem, 10vw, 10rem) clamp(1.25rem, 5vw, 6rem)', position: 'relative', overflowX: 'clip' }}>
      <Orbs items={[{ top: '-10%', right: '-12%', size: '40vw', color: 'var(--orb-1)', speed: 0.2 }]} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
        <p className="eyebrow" style={{ marginBottom: '2rem' }}>The brand · since 2025</p>

        {/* Replay sits right after the wordmark; wraps under it on narrow screens. */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'clamp(1rem, 3vw, 2.5rem)' }}>
          <EntityLockup on={inView} run={run} />
          {animationsEnabled && (
            <button
              type="button"
              onClick={() => setRun((n) => n + 1)}
              data-cursor="Replay"
              className="ent-replay"
              aria-label="Replay the ENTITY intro"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
              </svg>
              Replay intro
            </button>
          )}
        </div>
        <m.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.65 }}
          style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-dim)', margin: '1.5rem 0 2rem' }}
        >
          Chat · Bench · Shield · Voice · Acuity
        </m.p>

        <p style={{ maxWidth: '38rem', fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)', fontWeight: 500, lineHeight: 1.45, color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
          We <span style={{ color: 'var(--text)' }}>create</span>, <span style={{ color: 'var(--text)' }}>optimize</span> and{' '}
          <span style={{ color: 'var(--text)' }}>deliver</span> products that give their best straight out of the box.
        </p>

        <div className="bento">
          {APPS.map((app, i) => (
            <AppCard key={app.name} app={app} index={i} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  )
}

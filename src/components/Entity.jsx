import { useRef } from 'react'
import { m, useInView } from 'framer-motion'
import Orbs from './Orbs'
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
    meta: 'Android · v2.2.1',
    mark: 'bench',
    blurb: 'The same three-arm ablation as a standalone tool, so any arm64 phone can reproduce the results.',
    proof: 'Results stay on the phone; sharing is opt-in',
    href: 'https://kkjjkamal123.github.io/ENTITY-WEB/apps/',
    span: 6, spanMd: 3,
  },
  {
    name: 'ENTITY Shield',
    meta: 'Android',
    mark: 'shield',
    blurb: 'Phishing, scam and threat detection that runs on the phone, with an isolated link sandbox.',
    proof: 'Bharat AI-SoC Challenge 2026–27',
    href: 'https://github.com/kkjjkamal123/ENTITY-Shield',
    span: 4, spanMd: 3,
  },
  {
    name: 'ENTITY Voice',
    meta: 'macOS',
    mark: 'voice',
    blurb: 'Hands-free, on-device voice control for the Mac.',
    proof: 'Shipping as Vox while it’s renamed',
    href: 'https://github.com/kkjjkamal123/Vox',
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

// The ENTITY E, one rect per pixel of the original icon. When `on` turns
// true the pixels resolve along the diagonal, once (about 0.6 s).
export function PixelE({ height = 120, on = true, style }) {
  return (
    <svg
      className={`px-mark${on ? ' on' : ''}`}
      viewBox={`0 0 ${E_MARK.w} ${E_MARK.h}`}
      height={height}
      width={(height * E_MARK.w) / E_MARK.h}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, ...style }}
    >
      {E_MARK.cells.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" style={{ '--d': `${(x + y) * 22}ms` }} />
      ))}
    </svg>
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
      initial={{ opacity: 0, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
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

  return (
    <section id="entity" ref={ref} className="cv-auto" style={{ padding: 'clamp(5rem, 10vw, 10rem) clamp(1.25rem, 5vw, 6rem)', background: 'var(--bg-2)', position: 'relative', overflow: 'hidden' }}>
      <Orbs items={[{ top: '-10%', right: '-12%', size: '40vw', color: 'var(--orb-1)', speed: 0.2 }]} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
        <p className="eyebrow" style={{ marginBottom: '2rem' }}>The brand · since 2025</p>

        {/* The lockup: the pixel E is the wordmark's first letter, NTITY sits on its middle. */}
        <h2 style={{ '--h': 'clamp(84px, 13vw, 160px)', display: 'flex', alignItems: 'center', margin: 0 }}>
          <span className="sr-only">ENTITY</span>
          <PixelE on={inView} style={{ height: 'var(--h)', width: 'auto' }} />
          <m.span
            aria-hidden="true"
            initial={{ opacity: 0, x: -6 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.5, ease: [0.23, 1, 0.32, 1] }}
            style={{ fontSize: 'calc(var(--h) * 0.5)', fontWeight: 700, letterSpacing: '0.3em', lineHeight: 1, marginLeft: '0.3em' }}
          >
            NTITY
          </m.span>
        </h2>
        <m.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.65 }}
          style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-dim)', margin: '1.5rem 0 2rem' }}
        >
          Chat · Bench · Shield · Voice · Acuity
        </m.p>

        <p style={{ maxWidth: '42rem', fontSize: '1.02rem', color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: '2.5rem' }}>
          The name on the apps I build and on the team I lead. As Team ENTITY:{' '}
          <span style={{ color: 'var(--text)', fontWeight: 600 }}>Silver</span> at BRICS Hi-Tech 2026 and{' '}
          <span style={{ color: 'var(--text)', fontWeight: 600 }}>1st place</span> at MathWorks Minidrone India 2026.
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

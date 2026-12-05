import { useId, useRef } from 'react'
import { m, useInView } from 'framer-motion'
import EntityWordmark from './EntityWordmark'
import Tilt from './Tilt'
import Orbs from './Orbs'
import { usePauseOffscreen } from '../lib/scroll'

const REPO = 'https://github.com/kkjjkamal123/ENTITY---Arm-Create-AI-Optimization-Challenge'

const APPS = [
  {
    name: 'Chat',
    platform: 'Android · Arm',
    glyph: 'chat',
    blurb: 'An LLM that runs fully offline on the phone and tunes itself to the device’s Arm CPU.',
    proof: '47% faster than Arm’s reference app · fix merged into llama.cpp',
    href: 'https://kkjjkamal123.github.io/ENTITY-WEB/',
  },
  {
    name: 'Bench',
    platform: 'Android',
    glyph: 'bench',
    blurb: 'The standalone benchmark app for ENTITY Chat, shipped in the same releases.',
    proof: 'Measures the runtime on your own phone',
    href: `${REPO}/releases`,
  },
  {
    name: 'Shield',
    platform: 'Android · Arm',
    glyph: 'shield',
    blurb: 'Catches phishing, scams and threats on the phone itself, with an isolated link sandbox and explanations in English and Hindi.',
    proof: 'Bharat AI-SoC Challenge 2026–27',
    href: 'https://github.com/kkjjkamal123/ENTITY-Shield',
  },
  {
    name: 'Voice',
    platform: 'macOS',
    glyph: 'voice',
    blurb: 'Hands-free, on-device voice control for the Mac: wake word, streaming commands, music, messages and timers.',
    proof: 'Shipping as Vox while it’s renamed',
    href: 'https://github.com/kkjjkamal123/Vox',
  },
]

// The brand mark: an E built from three bars inside a cobalt tile, with a
// node circling it on a dashed orbit. Spin and pulse are plain CSS, so the
// site-wide reduce-motion rule and usePauseOffscreen both stop them.
// Comet tail: dots trailing the orbiting node, shrinking and fading.
const TAIL = Array.from({ length: 9 }, (_, i) => {
  const a = (-90 - i * 5) * (Math.PI / 180)
  return { cx: 60 + 52 * Math.cos(a), cy: 60 + 52 * Math.sin(a), r: 4 - i * 0.38, o: 1 - i * 0.11 }
})

const BARS = [
  { x: 44, y: 42, width: 8, height: 36, axis: 'y', delay: 0.35 },
  { x: 44, y: 42, width: 32, height: 8, axis: 'x', delay: 0.55 },
  { x: 44, y: 56, width: 22, height: 8, axis: 'x', delay: 0.65 },
  { x: 44, y: 70, width: 32, height: 8, axis: 'x', delay: 0.75 },
]

export function EntityMark({ size = 160, draw = true }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" style={{ overflow: 'visible', flexShrink: 0 }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d84ff" />
          <stop offset="1" stopColor="#7a5aff" />
        </linearGradient>
        <radialGradient id={`${id}r`}>
          <stop offset="0" stopColor="#2e6bff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#2e6bff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#${id}r)`} className="ent-pulse" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="#7a5aff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="1 5" className="ent-spin ent-spin-rev" />
      <g className="ent-spin">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#4d84ff" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 6" />
        {TAIL.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={i ? '#4d84ff' : '#fff'} opacity={d.o} />
        ))}
      </g>
      <rect x="30" y="30" width="60" height="60" rx="16" fill={`url(#${id}g)`} />
      <rect x="30.5" y="30.5" width="59" height="59" rx="15.5" fill="none" stroke="#fff" strokeOpacity="0.35" />
      <g fill="#fff">
        {BARS.map(({ axis, delay, ...r }) => (
          <m.rect
            key={`${r.y}${r.width}`}
            {...r}
            rx="2"
            initial={{ [axis === 'x' ? 'scaleX' : 'scaleY']: 0 }}
            animate={{ [axis === 'x' ? 'scaleX' : 'scaleY']: draw ? 1 : 0 }}
            transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
            style={{ originX: 0, originY: 0 }}
          />
        ))}
      </g>
    </svg>
  )
}

function Glyph({ kind }) {
  switch (kind) {
    case 'chat':
      return (
        <>
          <path d="M16 20h32a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H30l-9 7v-7h-5a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z" fill="#fff" />
          {[24, 32, 40].map((x, i) => (
            <circle key={x} cx={x} cy="33" r="2.6" fill="#2e6bff" className="ent-dot" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </>
      )
    case 'bench':
      return (
        <g fill="#fff">
          {[[16, 0.45], [27, 0.7], [38, 1]].map(([x, h], i) => (
            <rect key={x} x={x} y="18" width="8" height="30" rx="2" className="ent-bar" style={{ '--h': h, animationDelay: `${i * 0.2}s` }} />
          ))}
          <rect x="13" y="50" width="38" height="2.5" rx="1.2" opacity="0.6" />
        </g>
      )
    case 'shield':
      return (
        <>
          <path d="M32 12l17 6v12c0 11-7 19-17 23-10-4-17-12-17-23V18z" fill="#fff" />
          <path d="M24 32l6 6 11-12" fill="none" stroke="#2e6bff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="ent-check" />
        </>
      )
    default:
      return (
        <g fill="#fff">
          {[8, 18, 28, 14, 22, 10].map((h, i) => (
            <rect key={i} x={13 + i * 7} y={32 - h / 2} width="4" height={h} rx="2" className="ent-wave" style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </g>
      )
  }
}

// One icon family: the mark's gradient tile, a white glyph per app, and
// the brand E in the corner so each icon still reads as ENTITY alone.
export function AppIcon({ glyph, size = 56 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ flexShrink: 0, filter: 'drop-shadow(0 8px 20px rgba(46,107,255,0.35))' }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d84ff" />
          <stop offset="1" stopColor="#7a5aff" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id}g)`} />
      <rect x="0.5" y="0.5" width="63" height="63" rx="15.5" fill="none" stroke="#fff" strokeOpacity="0.3" />
      <Glyph kind={glyph} />
      <g fill="#fff" opacity="0.75">
        <rect x="51" y="51" width="2" height="7" />
        <rect x="51" y="51" width="6" height="2" />
        <rect x="51" y="54.5" width="4" height="1.5" />
        <rect x="51" y="56" width="6" height="2" />
      </g>
    </svg>
  )
}

function AppCard({ app, index, inView }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 26 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: 0.2 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      style={{ '--span': 6, '--span-md': 3 }}
    >
      <Tilt max={4} scale={1} style={{ height: '100%' }}>
        <a
          href={app.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Open"
          className="glass glass-hover"
          style={{ padding: 'clamp(1.4rem, 2.5vw, 2rem)', height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AppIcon glyph={app.glyph} />
            <div>
              <h3 className="mega" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
                ENTITY <span style={{ color: 'var(--accent)' }}>{app.name}</span>
              </h3>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.64rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '0.35rem' }}>
                {app.platform}
              </div>
            </div>
          </div>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>{app.blurb}</p>
          <div style={{ marginTop: 'auto', paddingTop: '0.9rem', borderTop: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: '0.68rem', letterSpacing: '0.08em', color: 'var(--text)' }}>
            <span style={{ color: 'var(--accent)' }}>→</span> {app.proof}
          </div>
        </a>
      </Tilt>
    </m.div>
  )
}

export default function Entity() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  usePauseOffscreen(ref)

  return (
    <section id="entity" ref={ref} className="cv-auto" style={{ padding: 'clamp(5rem, 10vw, 10rem) clamp(1.25rem, 5vw, 6rem)', background: 'var(--bg-2)', position: 'relative', overflow: 'hidden' }}>
      <Orbs
        items={[
          { top: '-10%', left: '-12%', size: '44vw', color: 'var(--orb-1)', speed: 0.24 },
          { bottom: '-14%', right: '-10%', size: '36vw', color: 'var(--orb-2)', speed: 0.3 },
        ]}
      />

      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
        <p className="eyebrow" style={{ marginBottom: '1.5rem' }}>The brand · since 2025</p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(1.5rem, 4vw, 3.5rem)', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <m.div
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={inView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <Tilt max={18} scale={1.06}>
              <EntityMark size={150} draw={inView} />
            </Tilt>
          </m.div>
          <div style={{ flex: '1 1 300px', minWidth: 0 }}>
            <EntityWordmark start={inView} />
            <div style={{ fontFamily: 'var(--mono)', fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '0.8rem' }}>
              Chat <span style={{ color: 'var(--accent)' }}>·</span> Bench <span style={{ color: 'var(--accent)' }}>·</span> Shield <span style={{ color: 'var(--accent)' }}>·</span> Voice
            </div>
          </div>
        </div>

        <p style={{ maxWidth: '44rem', fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: 1.85, marginBottom: '3rem' }}>
          The name on the apps I build and on the team I lead. All four apps run on the device itself, with nothing sent to a server.
          As Team ENTITY: <span style={{ color: 'var(--text)', fontWeight: 600 }}>Silver</span> at BRICS Hi-Tech 2026 and{' '}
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

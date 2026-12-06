import { useRef } from 'react'
import { m, useInView, useScroll, useTransform } from 'framer-motion'
import { useAnimations } from './AnimationContext'
import SplitReveal from './SplitReveal'
import Orbs from './Orbs'
import Tilt from './Tilt'
import Gallery from './Gallery'

// ── Edit this array to add/remove milestones — newest at the bottom ─────
// Each entry: { year, title, detail, links?, photos? }. Keep details to one or two lines.
const LOG = [
  {
    year: '2020',
    title: 'First commit',
    detail: 'Joined GitHub and started with web experiments, scripts and small tools.',
  },
  {
    year: '2024',
    title: 'Engineering',
    detail: 'Started a B.E. in Electronics and Communication Engineering. First hardware project: Moist-Reader, which measures soil moisture without a moisture sensor. 1st place at the AICon’24 24-hour hackathon.',
  },
  {
    year: '2025',
    title: 'ENTITY',
    detail: 'Started ENTITY, my brand and the name of the team I lead. The apps: ENTITY Chat, an on-device LLM runtime for Arm Android phones (47% faster token generation than Arm’s reference app, fix merged into llama.cpp); ENTITY Bench, its benchmark app; ENTITY Shield, on-device phishing and scam detection; ENTITY Voice (now Vox), voice control for macOS; and Acuity, which tests where vision models stop reading documents.',
  },
  {
    year: '2025',
    title: 'Industry',
    detail: 'Thermal Engineer at ULOG3 (CubeSat thermal and battery R&D, ongoing). Maintenance technician intern at Chennai Metro Rail. Top 40 in India at the Lam Research Challenge 2025.',
  },
  {
    year: '2026',
    title: 'IRoC-U semifinalist',
    detail: 'Semifinalist at the ISRO Robotics Challenge – University (IRoC-U 2026) with Team ASUNAMA. Now leading Team ENTITY on NIDAR (flight-control and autopilot firmware for India’s VEGA RISC-V board) and Team AKATSUKI on a Caterpillar rover.',
  },
  {
    year: '2026',
    title: 'Silver for India',
    detail: 'Silver Medal in Aerial Robotics at the BRICS Hi-Tech Competition 2026 in Russia (2nd internationally, 1st in India’s national ranking), leading Team ENTITY with teammate Bejin Paul J. I wrote the autonomous mission script and the ground dashboard. Awarded the BRICS Hi-Tech Skills Passport and Badge of Honour.',
    links: [
      { href: '/brics-2026/', label: 'Read how the drone works' },
      { href: 'https://www.linkedin.com/pulse/india-wins-5-medals-brics-hi-tech-future-skills-2026-including-f5pcc/', label: 'Press: India wins 5 medals at BRICS Hi-Tech 2026' },
    ],
    photos: [
      { name: 'brics-flag', alt: 'Wrapped in the Indian flag at BRICS Hi-Tech 2026' },
      { name: 'brics-podium', alt: 'The Aerial Robotics medal ceremony at BRICS Hi-Tech 2026, with Team India (Kamalesh VS and Bejin Paul J) holding the Indian flag on the silver step' },
      { name: 'brics-medals', alt: 'With the silver medals beside the drone arena' },
      { name: 'brics-drone', alt: 'With the drone in the marker-grid flight arena' },
      { name: 'brics-hover', alt: 'The drone hovering over the marker grid during the mission' },
      { name: 'brics-team', alt: 'With fellow competitors and the Indian flag at the BRICS Hi-Tech 2026 venue' },
      { name: 'brics-presenting', alt: 'Presenting the drone’s sensors and navigation to the judges', wide: true },
    ],
  },
  {
    year: '2026',
    title: 'National champion',
    detail: '1st Place, MathWorks Minidrone Competition India 2026 (MathWorks India, Bangalore, 25–26 November). Leading Team ENTITY with Varshini R, Venkadalakshmi Raveendiran and Vishnuvardhan K S: a line-following drone built in MATLAB and Simulink. Vishnuvardhan and I built and simulated the Simulink blocks; I also wrote the simulation test tools and the ground dashboard, and was the safety pilot.',
    photos: [
      { name: 'matlab-trophy', alt: 'Receiving the 1st place trophy at the MathWorks Minidrone Competition India 2026 finals' },
      { name: 'matlab-fleet', alt: '1st place certificate and trophy with the competition drones' },
      { name: 'matlab-team', alt: 'The team with their 1st place certificates at MathWorks India, Bangalore', wide: true },
    ],
  },
  {
    year: 'NOW',
    title: 'Model Rocket V1',
    detail: 'A 3D-printed rocket, from airframe to avionics. Fin geometry, CP/CG tuning and an IMU + barometer flight log.',
  },
]

// Scroll-linked rail. Each row owns its own segment of the line; the
// segment fills as the row crosses the reading line (60% down the
// viewport) and the row's node lights up as the fill reaches it. The
// rows tile vertically, so the segments read as one line filling down.
// Values are motion values bound straight to style — no React render
// happens while scrolling.
function LogRow({ item, index, inView, last, live }) {
  const rowRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: rowRef, offset: ['start 60%', 'end 60%'] })
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1])
  const lit = useTransform(scrollYProgress, [0, 0.04], [0, 1])
  const now = item.year === 'NOW'

  return (
    <m.div
      ref={rowRef}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: 0.25 + index * 0.12 }}
      className="traj-row"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(90px, 140px) 24px minmax(0, 1fr)',
        gap: 'clamp(1rem, 3vw, 2.5rem)',
        alignItems: 'start',
      }}
    >
      <div className="mega" style={{ position: 'relative', fontSize: 'clamp(1.6rem, 4vw, 2.6rem)', lineHeight: 1.1, textAlign: 'right' }}>
        <span style={{ color: now ? 'var(--accent)' : 'var(--text-faint)' }}>{item.year}</span>
        {/* Accent copy of the year, faded in as the row is reached */}
        {!now && (
          <m.span aria-hidden="true" style={{ position: 'absolute', inset: 0, color: 'var(--text)', opacity: live ? lit : 0 }}>
            {item.year}
          </m.span>
        )}
      </div>

      {/* Rail node + this row's segment of the line */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', alignSelf: 'stretch', paddingTop: '0.55em' }} aria-hidden="true">
        <span style={{ position: 'relative', width: 11, height: 11, flexShrink: 0 }}>
          <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid var(--accent)', background: now ? 'var(--accent-fill)' : 'var(--bg-2)' }} />
          <m.span
            style={{
              position: 'absolute', inset: -1, borderRadius: '50%',
              background: 'var(--accent-fill)',
              boxShadow: '0 0 0 4px var(--accent-dim), 0 0 16px var(--accent-glow)',
              opacity: live ? lit : (now ? 1 : 0),
              scale: live ? lit : 1,
            }}
          />
        </span>
        {!last && (
          <span style={{ position: 'relative', width: 1, flexGrow: 1, background: 'var(--border)', marginTop: 6, marginBottom: -6 }}>
            <m.span
              style={{
                position: 'absolute', inset: 0, width: 2, left: -0.5,
                background: 'linear-gradient(180deg, var(--accent-fill), var(--accent))',
                boxShadow: '0 0 10px var(--accent-glow)',
                transformOrigin: '50% 0%',
                scaleY: live ? fill : 0,
              }}
            />
          </span>
        )}
      </div>

      <div style={{ paddingBottom: last ? 0 : 'clamp(1.25rem, 3vw, 2rem)' }}>
        <Tilt max={3} scale={1}>
          <div
            className="glass glass-hover"
            style={{ padding: 'clamp(1.2rem, 2.5vw, 1.75rem)', maxWidth: '620px' }}
          >
            <h3 className="mega" style={{ fontSize: 'clamp(1.3rem, 3vw, 2rem)', marginBottom: '0.5rem' }}>
              {item.title}
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
              {item.detail}
            </p>
            {item.links && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem 1.25rem', marginTop: '0.75rem' }}>
                {item.links.map((l) => {
                  const external = l.href.startsWith('http')
                  return (
                    <a key={l.href} href={l.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent)' }}>
                      {l.label} {external ? '↗' : '→'}
                    </a>
                  )
                })}
              </div>
            )}
            {item.photos && <Gallery photos={item.photos} label={item.title} />}
          </div>
        </Tilt>
      </div>
    </m.div>
  )
}

export default function Trajectory() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const { animationsEnabled } = useAnimations()

  return (
    <section id="trajectory" ref={ref} className="cv-auto" style={{ padding: 'clamp(5rem, 10vw, 10rem) clamp(1.25rem, 5vw, 6rem)', position: 'relative', overflow: 'hidden', background: 'var(--bg-2)' }}>
      <Orbs
        items={[
          { top: '5%', left: '-8%', size: '38vw', color: 'var(--orb-2)', speed: 0.18 },
          { bottom: '5%', right: '-6%', size: '34vw', color: 'var(--orb-1)', speed: 0.28 },
        ]}
      />

      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <p className="eyebrow" style={{ marginBottom: '1rem' }}>Timeline</p>

        <h2 className="mega" style={{ fontSize: 'clamp(3rem, 10vw, 8rem)', marginBottom: 'clamp(2.5rem, 6vw, 4.5rem)' }}>
          <SplitReveal text="TRAJECTORY" inView={inView} delay={0.05} />
        </h2>

        <div>
          {LOG.map((item, i) => (
            <LogRow key={item.year + item.title} item={item} index={i} inView={inView} last={i === LOG.length - 1} live={animationsEnabled} />
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .traj-row { grid-template-columns: 58px 16px minmax(0, 1fr) !important; }
        }
      `}</style>
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Collapsed photo gallery for a timeline entry. Nothing is fetched until it
// is opened: the grid loads ~40 kB thumbnails, the full image only loads in
// the viewer. Thumbnails are plain images, not `.glass` panes: a
// backdrop-filter behind every photo costs a blur pass per frame while
// scrolling and shows nothing, since the photo covers it.
//
// photos: [{ name, alt, wide? }] → /img/<name>-thumb.jpg and /img/<name>.jpg
export default function Gallery({ photos, label }) {
  const [open, setOpen] = useState(false)
  const [viewing, setViewing] = useState(null) // index in photos, or null

  return (
    <div style={{ marginTop: '1rem' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.45rem 0.9rem',
          fontFamily: 'var(--mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--accent)',
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: 100,
          cursor: 'pointer',
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"
          style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s ease' }}>
          <path d="M9 6l6 6-6 6" />
        </svg>
        {open ? 'Hide photos' : `Show photos (${photos.length})`}
      </button>

      {open && (
        <div style={{ marginTop: '0.8rem', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem' }}>
          {photos.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setViewing(i)}
              aria-label={`View larger: ${p.alt}`}
              data-cursor="View"
              style={{
                gridColumn: p.wide ? '1 / -1' : undefined,
                aspectRatio: p.wide ? '4 / 3' : '3 / 4',
                padding: 0,
                border: '1px solid var(--border)',
                borderRadius: 12,
                overflow: 'hidden',
                background: 'var(--bg-2)',
                cursor: 'zoom-in',
              }}
            >
              <img
                src={`/img/${p.name}-thumb.jpg`}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </button>
          ))}
        </div>
      )}

      {viewing !== null && (
        <Viewer photos={photos} index={viewing} setIndex={setViewing} label={label} />
      )}
    </div>
  )
}

// Full-screen viewer. Portalled to <body> because the timeline card sits
// inside a Tilt transform, which would trap position: fixed inside the card.
function Viewer({ photos, index, setIndex, label }) {
  const closeRef = useRef(null)
  const p = photos[index]
  const close = () => setIndex(null)
  const step = (d) => setIndex((index + d + photos.length) % photos.length)

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null)
      else if (e.key === 'ArrowRight') setIndex((index + 1) % photos.length)
      else if (e.key === 'ArrowLeft') setIndex((index - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, photos.length, setIndex])

  const btn = {
    position: 'absolute',
    width: 44,
    height: 44,
    display: 'grid',
    placeItems: 'center',
    color: '#fff',
    background: 'rgba(0,0,0,0.55)',
    border: '1px solid rgba(255,255,255,0.25)',
    borderRadius: '50%',
    cursor: 'pointer',
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} photos`}
      onClick={close}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(3,5,10,0.92)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 16px 16px',
        cursor: 'zoom-out',
      }}
    >
      <img
        key={p.name}
        src={`/img/${p.name}.jpg`}
        alt={p.alt}
        decoding="async"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '100%', maxHeight: 'calc(100% - 3rem)', objectFit: 'contain', borderRadius: 8, cursor: 'default' }}
      />
      <p style={{ color: '#d6dae3', fontSize: '0.85rem', marginTop: '0.75rem', textAlign: 'center', maxWidth: '60ch' }}>
        {p.alt} <span style={{ color: '#8a90a0' }}>· {index + 1}/{photos.length}</span>
      </p>

      <button ref={closeRef} type="button" aria-label="Close" onClick={close} style={{ ...btn, top: 12, right: 12 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1) }} style={{ ...btn, left: 12, top: '50%', transform: 'translateY(-50%)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1) }} style={{ ...btn, right: 12, top: '50%', transform: 'translateY(-50%)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </>
      )}
    </div>,
    document.body
  )
}

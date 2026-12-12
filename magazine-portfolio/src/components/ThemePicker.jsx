/*
 * Reader theme picker.
 *
 * Each option previews the page in that theme (background, a serif "Aa" in
 * its text colour, an accent rule) so readers choose by looking. Arrow keys
 * move between options, Escape closes. `inline` renders a compact row of
 * swatches for the mobile menu.
 */
import { useEffect, useRef, useState } from 'react'
import {
  READER_THEMES, currentTheme, isFestiveSeason, setTheme,
  toggleFestive, toggleParticles, useReaderTheme,
} from '../lib/readerTheme'
import './ThemePicker.css'

const Sparkles = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
  </svg>
)
const Bulb = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" />
  </svg>
)
const Chevron = ({ up }) => (
  <svg className={`tp-chev ${up ? 'tp-chev--up' : ''}`} width="13" height="13" viewBox="0 0 24 24"
       fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

function choose(id, e) {
  const box = e.currentTarget.getBoundingClientRect()
  setTheme(id, { x: e.clientX || box.left + box.width / 2, y: e.clientY || box.top + box.height / 2 })
}

function Switches({ particles, festive }) {
  return (
    <>
      <button className="tp-switch-row" role="switch" aria-checked={particles} onClick={toggleParticles}>
        <Sparkles /> Ambient particles <span className="tp-switch" aria-hidden="true" />
      </button>
      {isFestiveSeason() && (
        <button className="tp-switch-row tp-switch-row--festive" role="switch" aria-checked={festive}
                onClick={toggleFestive}>
          <Bulb /> Christmas lights &amp; snow <span className="tp-switch" aria-hidden="true" />
        </button>
      )}
    </>
  )
}

export default function ThemePicker({ inline = false }) {
  const { id, particles, festive } = useReaderTheme()
  const theme = currentTheme()
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const list = useRef(null)

  useEffect(() => {
    if (inline) return
    const onDoc = e => { if (root.current && !root.current.contains(e.target)) setOpen(false) }
    const onKey = e => {
      if (e.key === 'Escape') { setOpen(false); root.current?.querySelector('.tp-trigger')?.focus() }
    }
    document.addEventListener('click', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey) }
  }, [inline])

  useEffect(() => {
    if (open) list.current?.querySelector('[aria-checked="true"]')?.focus()
  }, [open])

  function onArrow(e) {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
    const items = [...list.current.querySelectorAll('[role="radio"]')]
    const i = items.indexOf(document.activeElement)
    if (i < 0) return
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : i - 1
    items[(next + items.length) % items.length].focus()
    e.preventDefault()
  }

  if (inline) {
    return (
      <div className="tp-inline">
        <p className="tp-label">Reading theme · <span>{theme.name}</span></p>
        <div className="tp-dots" role="radiogroup" aria-label="Reading theme">
          {READER_THEMES.map(t => (
            <button key={t.id} role="radio" aria-checked={id === t.id} aria-label={t.name} title={t.name}
                    className="tp-dot" style={{ '--bg': t.bg, '--ac': t.accent }}
                    onClick={e => choose(t.id, e)} />
          ))}
        </div>
        <Switches particles={particles} festive={festive} />
      </div>
    )
  }

  return (
    <div ref={root} className="tp">
      <button className="tp-trigger" aria-expanded={open} aria-haspopup="dialog"
              aria-controls="tp-panel" onClick={() => setOpen(o => !o)}>
        <span className="tp-sw" style={{ '--bg': theme.bg, '--ac': theme.accent }} aria-hidden="true" />
        Theme: <b>{theme.name}</b>
        <Chevron up={open} />
      </button>

      {open && (
        <div id="tp-panel" className="tp-panel" role="dialog" aria-label="Reading theme">
          <p className="tp-head">Reading theme</p>
          <div ref={list} className="tp-options" role="radiogroup" aria-label="Reading theme" onKeyDown={onArrow}>
            {READER_THEMES.map(t => (
              <button key={t.id} role="radio" aria-checked={id === t.id} tabIndex={id === t.id ? 0 : -1}
                      className="tp-opt" onClick={e => choose(t.id, e)}>
                <span className="tp-preview" style={{ '--bg': t.bg, '--ac': t.accent, '--tx': t.text }}
                      aria-hidden="true">
                  <span className="tp-aa">Aa</span><span className="tp-rule" />
                </span>
                <span className="tp-txt">
                  <span className="tp-nm">{t.name}</span>
                  <span className="tp-md">{t.mood}</span>
                </span>
              </button>
            ))}
          </div>
          <Switches particles={particles} festive={festive} />
        </div>
      )}
    </div>
  )
}

/*
 * Reader theme store (no library).
 *
 * Each theme only re-points the CSS tokens in index.css through
 * data-boss-theme on <html>, so no component needs to know which theme is on.
 * Choices are kept in localStorage under boss.prefs.
 *
 * Festive (Christmas) mode shows the string of lights and adds snow to the
 * particles. It is on by default from Dec 1 to Jan 6 and readers can turn it off.
 */
import { useSyncExternalStore } from 'react'

const PREFS = 'boss.prefs'

export const READER_THEMES = [
  { id: 'noir',    name: 'Noir Gold',       mood: 'The house look. Black and antique gold.',
    bg: '#0a0a0a', accent: '#c9960c', text: '#f5f0e8' },
  { id: 'ivory',   name: 'Ivory Ink',       mood: 'Warm paper, black ink. For daylight.',
    bg: '#f6f2ea', accent: '#85600f', text: '#1a1814' },
  { id: 'saffron', name: 'Onyx Saffron',    mood: 'Pure black, bright yellow. Loud and clear.',
    bg: '#050505', accent: '#f5c400', text: '#fafafa' },
  { id: 'pearl',   name: 'Midnight Pearl',  mood: 'Deep navy and champagne. Quiet evenings.',
    bg: '#0b1020', accent: '#e3cf9f', text: '#eef1f7' },
  { id: 'emerald', name: 'Emerald Reserve', mood: 'Forest green and brass. A private library.',
    bg: '#07130f', accent: '#d9b45a', text: '#eef3ef' },
  { id: 'sepia',   name: 'Narra Sepia',     mood: 'Warm wood tones. Easiest on the eyes at night.',
    bg: '#1b1510', accent: '#e3ab6c', text: '#f2e6d6' },
]

// Dec 1 – Jan 6 (Three Kings). Change here to move the season.
export function isFestiveSeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate()
  return m === 11 || (m === 0 && day <= 6)
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function readPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS)) || {} } catch { return {} }
}

const p = readPrefs()
let state = {
  id: READER_THEMES.some(t => t.id === p.theme) ? p.theme : 'noir',
  particles: typeof p.particles === 'boolean' ? p.particles : !reducedMotion(),
  festive: isFestiveSeason() && (typeof p.festive === 'boolean' ? p.festive : true),
}

const listeners = new Set()
const emit = () => listeners.forEach(fn => fn())

function save() {
  try {
    localStorage.setItem(PREFS, JSON.stringify({
      theme: state.id, particles: state.particles,
      // only remember festive while it's the season, so next year starts fresh
      ...(isFestiveSeason() ? { festive: state.festive } : {}),
    }))
  } catch { /* private mode: lasts for the visit */ }
}

export function currentTheme() {
  return READER_THEMES.find(t => t.id === state.id) || READER_THEMES[0]
}

export function applyTheme() {
  const html = document.documentElement
  html.setAttribute('data-boss-theme', state.id)
  if (state.festive) html.setAttribute('data-festive', '')
  else html.removeAttribute('data-festive')
  let meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.appendChild(meta)
  }
  meta.content = currentTheme().bg
}

function update(patch) {
  state = { ...state, ...patch }
  applyTheme()
  save()
  emit()
}

/**
 * Switch theme. Where the browser supports view transitions the new theme
 * spreads in a circle from where the reader clicked; elsewhere it just changes.
 */
export function setTheme(id, origin) {
  if (id === state.id) return
  const swap = () => update({ id })
  if (!document.startViewTransition || reducedMotion() || !origin) return swap()
  const { x, y } = origin
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  document.startViewTransition(swap).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
    )
  })
}

export const toggleParticles = () => update({ particles: !state.particles })
export const toggleFestive = () => update({ festive: !state.festive })

function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
const getSnapshot = () => state

export function useReaderTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

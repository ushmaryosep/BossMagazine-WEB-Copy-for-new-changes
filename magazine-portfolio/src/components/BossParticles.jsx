/*
 * Ambient gold dust behind the pages.
 *
 * Three depths of points drift slowly upward and twinkle; a few four-point
 * sparkles turn as they go. Nearer points are larger, brighter, faster and
 * shift more with scroll and pointer, which gives the page depth.
 * In festive mode, soft snowflakes fall through the dust.
 *
 * Colour comes from the theme tokens (--accent-rgb, --snow-rgb,
 * --particle-alpha). One fixed canvas, capped point count, paused when the
 * tab is hidden, a single still frame for reduced motion.
 */
import { useEffect, useRef } from 'react'
import { useReaderTheme } from '../lib/readerTheme'

const rand = (a, b) => a + Math.random() * (b - a)
const wrap = (v, max) => ((v % max) + max) % max

export default function BossParticles() {
  const { id, particles, festive } = useReaderTheme()
  const canvasRef = useRef(null)
  const api = useRef(null)

  useEffect(() => {
    if (!particles) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, w = 0, h = 0, t = 0, scrollY = window.scrollY
    let dots = [], sparks = [], flakes = []
    let rgb = '201,150,12', snow = '255,255,255', strength = 1, snowing = false
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    function readColour() {
      const s = getComputedStyle(document.documentElement)
      rgb = s.getPropertyValue('--accent-rgb').trim() || rgb
      snow = s.getPropertyValue('--snow-rgb').trim() || snow
      strength = parseFloat(s.getPropertyValue('--particle-alpha')) || 1
      snowing = document.documentElement.hasAttribute('data-festive')
    }

    function seed() {
      const n = Math.min(w < 700 ? 40 : 85, Math.round((w * h) / 13000))
      dots = Array.from({ length: n }, () => {
        const z = Math.random() < .55 ? .35 : Math.random() < .75 ? .65 : 1
        return { x: rand(0, w), y: rand(0, h), z, r: z * rand(.8, 1.8),
          vy: -z * rand(.04, .14), sway: rand(0, Math.PI * 2),
          tw: rand(0, Math.PI * 2), tws: rand(.008, .025) }
      })
      sparks = Array.from({ length: w < 700 ? 4 : 8 }, () => ({
        x: rand(0, w), y: rand(0, h), z: rand(.6, 1), s: rand(3.5, 6),
        rot: rand(0, Math.PI), vr: rand(-.004, .004), vy: -rand(.03, .08),
        tw: rand(0, Math.PI * 2), tws: rand(.006, .016) }))
      flakes = Array.from({ length: w < 700 ? 28 : 60 }, () => {
        const z = rand(.35, 1)
        return { x: rand(0, w), y: rand(0, h), z, r: z * rand(1.2, 2.8),
          vy: z * rand(.25, .6), sway: rand(0, Math.PI * 2), sws: rand(.006, .015) }
      })
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed(); draw()
    }

    const offset = z => ({ ox: pointer.x * z * 14, oy: pointer.y * z * 10 - ((scrollY * z * .12) % h) })

    function sparkle(x, y, size, rot, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
      ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = 1; ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(-size, 0); ctx.lineTo(size, 0); ctx.moveTo(0, -size); ctx.lineTo(0, size)
      ctx.stroke()
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.6)
      g.addColorStop(0, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }

    function draw() {
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        const { ox, oy } = offset(d.z)
        const x = wrap(d.x + ox + Math.sin(d.sway + t * .004) * 6 * d.z, w)
        const y = wrap(d.y + oy, h)
        const a = (.35 + .6 * (.5 + .5 * Math.sin(d.tw))) * (.4 + .6 * d.z) * strength
        ctx.fillStyle = `rgba(${rgb},${a})`
        ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2); ctx.fill()
      }
      for (const s of sparks) {
        const { ox, oy } = offset(s.z)
        const a = (.2 + .7 * Math.max(0, Math.sin(s.tw))) * strength
        sparkle(wrap(s.x + ox, w), wrap(s.y + oy, h), s.s * (.7 + .3 * Math.sin(s.tw)), s.rot, a)
      }
      if (snowing) {
        for (const f of flakes) {
          const { ox, oy } = offset(f.z)
          const x = wrap(f.x + ox + Math.sin(f.sway) * 18 * f.z, w)
          const y = wrap(f.y + oy, h)
          const a = (.25 + .5 * f.z) * strength
          const g = ctx.createRadialGradient(x, y, 0, x, y, f.r * 1.8)
          g.addColorStop(0, `rgba(${snow},${a})`); g.addColorStop(1, `rgba(${snow},0)`)
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(x, y, f.r * 1.8, 0, Math.PI * 2); ctx.fill()
        }
      }
    }

    function step() {
      t++
      pointer.x += (pointer.tx - pointer.x) * .04
      pointer.y += (pointer.ty - pointer.y) * .04
      for (const d of dots) { d.y += d.vy; d.tw += d.tws }
      for (const s of sparks) { s.y += s.vy; s.rot += s.vr; s.tw += s.tws }
      if (snowing) for (const f of flakes) { f.y += f.vy; f.sway += f.sws }
      draw()
      raf = requestAnimationFrame(step)
    }

    const start = () => { if (!still && !raf) raf = requestAnimationFrame(step) }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }
    const onVisibility = () => (document.hidden ? stop() : start())
    const onMove = e => { pointer.tx = (e.clientX / w - .5) * -2; pointer.ty = (e.clientY / h - .5) * -2 }
    const onScroll = () => { scrollY = window.scrollY; if (still) draw() }

    api.current = { refresh: () => { readColour(); draw() } }
    readColour(); resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    start()
    return () => {
      stop(); api.current = null
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [particles])

  // A new theme or festive switch brings new colours; read them once applied.
  useEffect(() => {
    const r = requestAnimationFrame(() => api.current?.refresh())
    return () => cancelAnimationFrame(r)
  }, [id, festive])

  if (!particles) return null
  return <canvas ref={canvasRef} className="boss-particles" aria-hidden="true" />
}

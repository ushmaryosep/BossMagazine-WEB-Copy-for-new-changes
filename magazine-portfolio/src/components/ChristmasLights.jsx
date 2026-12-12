/*
 * A string of Christmas lights along the top of the site.
 *
 * The wire is one SVG path that droops between hooks; bulbs hang from each
 * dip and twinkle on staggered timers. The number of bulbs follows the
 * window width. Shown only while festive mode is on (see readerTheme.js).
 */
import { useEffect, useState } from 'react'
import { useReaderTheme } from '../lib/readerTheme'
import './ChristmasLights.css'

const COLOURS = ['red', 'gold', 'green', 'blue', 'white']
const SPACING = 46   // px between bulbs
const DROOP = 7      // how far the wire sags between hooks

export default function ChristmasLights() {
  const { festive } = useReaderTheme()
  const [width, setWidth] = useState(() => window.innerWidth)

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!festive) return null

  const count = Math.max(6, Math.ceil(width / SPACING))
  const step = width / count
  // hooks sit at the top; the wire dips between them and a bulb hangs at each dip
  let d = 'M 0 3'
  for (let i = 0; i < count; i++) {
    const x0 = i * step, x1 = (i + 1) * step
    d += ` Q ${x0 + step / 2} ${3 + DROOP * 2} ${x1} 3`
  }

  return (
    <div className="xmas-lights" aria-hidden="true">
      <svg className="xmas-lights__wire" width={width} height="20" viewBox={`0 0 ${width} 20`}>
        <path d={d} fill="none" />
      </svg>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`xmas-bulb xmas-bulb--${COLOURS[i % COLOURS.length]}`}
          style={{
            left: `${(i + .5) * step}px`,
            animationDelay: `${(i * 0.37) % 2.4}s`,
            animationDuration: `${1.6 + (i % 4) * 0.45}s`,
          }}
        />
      ))}
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ZONES, zoneOf } from '../lib/score'

const SWEEP = 240
const START = -120 // graden, 0 = boven

const point = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const t = (deg * Math.PI) / 180
  return [cx + r * Math.sin(t), cy - r * Math.cos(t)]
}

const arcPath = (cx: number, cy: number, r: number, a: number, b: number) => {
  const [x1, y1] = point(cx, cy, r, a)
  const [x2, y2] = point(cx, cy, r, b)
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

const angleOf = (v: number) => START + (SWEEP * v) / 100

// Tekst waarvan de ZICHTBARE inkt gecentreerd staat op (cx, cy), niet het letter-vak.
// Cijfers als "1" houden links ruimte vrij, waardoor gewoon centreren scheef oogt.
function InkText(props: {
  cx: number
  cy: number
  size: number
  fill: string
  className: string
  children: string
}) {
  const ref = useRef<SVGTextElement>(null)
  const { cx, cy, size, children } = props
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const cs = getComputedStyle(el)
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx) return
    ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`
    const ls = parseFloat(cs.letterSpacing)
    ctx.letterSpacing = Number.isFinite(ls) ? `${(ls / parseFloat(cs.fontSize)) * size}px` : '0px'
    const m = ctx.measureText(children)
    const left = -m.actualBoundingBoxLeft
    const right = m.actualBoundingBoxRight
    el.setAttribute('x', (cx - (left + right) / 2).toFixed(2))
    el.setAttribute('y', (cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2).toFixed(2))
  }, [cx, cy, size, children])
  return (
    <text ref={ref} className={props.className} fontSize={props.size} fill={props.fill}>
      {children}
    </text>
  )
}

export function Meter({ score }: { score: number }) {
  const [go, setGo] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setGo(true), 60)
    return () => clearTimeout(t)
  }, [])

  const cx = 160
  const cy = 150
  const r = 118
  const gap = 1.6
  const zone = zoneOf(score)

  const ticks = Array.from({ length: 41 }, (_, i) => {
    const v = i * 2.5
    const major = i % 10 === 0
    const [x1, y1] = point(cx, cy, r - 14, angleOf(v))
    const [x2, y2] = point(cx, cy, r - (major ? 24 : 19), angleOf(v))
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a403c" strokeWidth={major ? 2 : 1} />
  })

  return (
    <div className={`meter ${go ? 'go' : ''}`}>
      <svg viewBox="0 8 320 204" role="img" aria-label={`Score ${score} van 100, ${zone.label}`}>
        {ticks}
        {ZONES.map((z, i) => {
          const end = Math.min(score, z.to)
          const full = end === z.to
          return (
            <g key={z.from}>
              <path className="zone dim" d={arcPath(cx, cy, r, angleOf(z.from) + gap, angleOf(z.to) - gap)} stroke={z.color} />
              {score > z.from && (
                <path
                  className="zone on"
                  pathLength={1}
                  style={{ transitionDelay: `${i * 0.2}s` }}
                  d={arcPath(cx, cy, r, angleOf(z.from) + gap, angleOf(end) - (full ? gap : 0))}
                  stroke={z.color}
                />
              )}
            </g>
          )
        })}
        <g className="needle" style={{ transform: `rotate(${go ? angleOf(score) : START}deg)` }}>
          <circle cx={cx} cy={cy - r} r={9} fill="#0f1110" stroke={zone.color} strokeWidth={3} />
          <circle cx={cx} cy={cy - r} r={3} fill={zone.color} />
        </g>
        <InkText cx={160} cy={132} size={96} fill={zone.color} className="big">
          {String(score)}
        </InkText>
        <InkText cx={160} cy={186} size={15} fill={zone.color} className="lbl">
          {zone.label.toUpperCase()}
        </InkText>
      </svg>
    </div>
  )
}

export function MiniMeter({ score }: { score: number | null }) {
  const c = 24
  const r = 19
  if (score === null) {
    return (
      <div className="mini" aria-label="Geen score">
        <svg viewBox="0 0 48 48">
          <path d={arcPath(c, c, r, START, START + SWEEP)} fill="none" stroke="#2c312e" strokeWidth={4} strokeLinecap="round" />
          <InkText cx={24} cy={24} size={19} fill="#979d96" className="mn">
            ?
          </InkText>
        </svg>
      </div>
    )
  }
  const color = zoneOf(score).color
  return (
    <div className="mini" aria-label={`Score ${score}`}>
      <svg viewBox="0 0 48 48">
        <path d={arcPath(c, c, r, START, START + SWEEP)} fill="none" stroke="#2c312e" strokeWidth={4} strokeLinecap="round" />
        {score > 0 && (
          <path d={arcPath(c, c, r, START, START + (SWEEP * score) / 100)} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
        )}
        <InkText cx={24} cy={24} size={19} fill={color} className="mn">
          {String(score)}
        </InkText>
      </svg>
    </div>
  )
}

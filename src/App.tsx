import { useEffect, useRef, useState } from 'react'
import './App.css'

const WORDS = ['love you', 'Love You', 'LOVE YOU']
const COLORS = ['#4682b4', '#1e90ff', '#00bfff', '#6495ed', '#4169e1']
const CENTER_TEXT = 'Love You'

// ===== Einstellungen =====
const START_DELAY = 9000 // ms bis die Fahrt nach unten beginnt
const SCROLL_MS = 2500 // Dauer der Fahrt (größer = langsamer)

const LOVE_COLORS = ['#ff2d4b', '#ff4d6d', '#e0173c', '#ff5c7a']
const LOVE_MAX_ALPHA = 0.30 // Transparenz der roten Texte (0.05 = kaum sichtbar, 0.5 = kräftig)
const LOVE_FLICKER = 0.25 // Stärke des Flackerns (0 = ruhig, 0.5 = stark)
const LOVE_GLOW = 6 // Leuchten um die Texte (0 = kein Glow)
const LOVE_APPEAR_MS = 8000 // Zeit, bis ALLE roten Texte vollständig erschienen sind
const LOVE_START_DELAY_MS = 0 // Wartezeit, bevor das erste rote "Love you" erscheint

type Particle = {
  x: number
  y: number
  order: number
  kind: 'outline' | 'fill'
  word: string
  color: string
  alpha: number
  flicker: number
  delay: number
  sizeMult: number
}

type LoveParticle = {
  x: number
  y: number
  word: string
  rgb: string // z. B. "255,45,75"
  size: number
  alpha: number
  flicker: number
  delay: number
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]

// "#ff2d4b" -> "255,45,75"
const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

const heartXY = (t: number): [number, number] => {
  const x = 16 * Math.sin(t) ** 3
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  return [x, -y]
}

const makeParticle = (
  x: number,
  y: number,
  order: number,
  kind: 'outline' | 'fill',
): Particle => ({
  x,
  y,
  order,
  kind,
  word: pick(WORDS),
  color: pick(COLORS),
  alpha: 0,
  flicker: rand(0, Math.PI * 2),
  delay: 0,
  sizeMult: rand(0.85, 1.15),
})

function buildScene(width: number, height: number) {
  // Herz so skalieren, dass es auf Handy und Desktop passt
  const scale = Math.min((width * 0.9) / 34, (height * 0.85) / 31)
  const unit = scale / 20 // 20 = Original-SCALE im pygame-Skript
  const cx = width / 2
  const cy = height / 2 - 2.5 * scale // Herz optisch mittig

  const toScreen = (x: number, y: number): [number, number] => [
    x * scale + cx,
    y * scale + cy,
  ]

  const particles: Particle[] = []

  // Outline
  const nOutline = 160
  const minGapOutline = 30 * unit
  const placedOutline: [number, number][] = []
  const outline: Particle[] = []
  for (let i = 0; i < nOutline; i++) {
    const t = (i / nOutline) * 2 * Math.PI
    const [bx, by] = heartXY(t)
    const [sx, sy] = toScreen(bx, by)
    if (placedOutline.some(([px, py]) => Math.hypot(sx - px, sy - py) < minGapOutline)) continue
    placedOutline.push([sx, sy])
    outline.push(makeParticle(sx, sy, i, 'outline'))
  }

  // Füllung
  const nFill = 130
  const minGapFill = 46 * unit
  const placedFill: [number, number][] = []
  const fill: Particle[] = []
  let attempts = 0
  while (fill.length < nFill && attempts < nFill * 80) {
    attempts++
    const t = rand(0, 2 * Math.PI)
    const r = rand(0, 0.86)
    const [bx, by] = heartXY(t)
    const [sx, sy] = toScreen(bx * r, by * r)
    if (placedFill.some(([qx, qy]) => Math.hypot(sx - qx, sy - qy) < minGapFill)) continue
    placedFill.push([sx, sy])
    fill.push(makeParticle(sx, sy, Math.floor(rand(0, 321)), 'fill'))
  }

  const outlineSpan = Math.max(0, ...outline.map((p) => p.order))
  const framesPerStep = 1.6
  const fillStart = Math.floor(outlineSpan * framesPerStep) + 30
  outline.forEach((p) => (p.delay = Math.floor(p.order * framesPerStep)))
  fill.forEach((p) => (p.delay = fillStart + p.order))
  particles.push(...outline, ...fill)

  // Mitte des Herzens = Koordinatenursprung
  const [centerX, centerY] = toScreen(0, 0)

  return { particles, unit, fillStart, centerX, centerY }
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const loveCanvasRef = useRef<HTMLCanvasElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [revealed, setRevealed] = useState(false)

  // Nach 9 Sekunden fährt der Screen nach unten
  useEffect(() => {
    const t1 = window.setTimeout(() => setScrolled(true), START_DELAY)
    const t2 = window.setTimeout(() => setRevealed(true), START_DELAY + SCROLL_MS)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  // Herz-Animation
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let raf = 0
    let last = 0
    let frame = 0
    let scene = buildScene(window.innerWidth, window.innerHeight)

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scene = buildScene(w, h)
      frame = 0
    }
    resize()
    window.addEventListener('resize', resize)

    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1 // 1 = ein 60-fps-Frame
      last = now
      frame += dt

      const w = window.innerWidth
      const h = window.innerHeight
      const { particles, unit, fillStart, centerX, centerY } = scene

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const p of particles) {
        if (frame > p.delay && p.alpha < 255) {
          p.alpha = Math.min(255, p.alpha + (14 + Math.random() * 4) * dt)
        }
        const flick = p.alpha >= 255 ? 0.75 + 0.25 * Math.sin(frame * 0.04 + p.flicker) : 1
        const a = (p.alpha / 255) * flick
        if (a <= 0) continue

        const size = (p.kind === 'outline' ? 20 : 17) * unit * p.sizeMult
        ctx.globalAlpha = a
        ctx.font = `bold ${size}px Arial, sans-serif`
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = a > 0.05 ? 10 * unit : 0
        ctx.fillText(p.word, p.x, p.y)
      }

      // Text in der Mitte
      const centerStart = fillStart + 200
      if (frame > centerStart) {
        const progress = Math.min(1, (frame - centerStart) / 60)
        const centerAlpha = 1 - Math.exp(-progress * 8)
        const pulse = 1 + 0.025 * Math.sin(frame * 0.05)

        ctx.save()
        ctx.translate(centerX, centerY)
        ctx.scale(pulse, pulse)
        ctx.globalAlpha = centerAlpha
        ctx.font = `bold ${54 * unit}px Georgia, serif`
        ctx.fillStyle = '#fffaf5'
        ctx.shadowColor = '#fffaf5'
        ctx.shadowBlur = 18 * unit
        ctx.fillText(CENTER_TEXT, 0, 0)
        ctx.restore()
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // Rote "Love you"-Texte über den ganzen Bildschirm (erscheinen wie im Herz)
  useEffect(() => {
    if (!scrolled) return
    const canvas = loveCanvasRef.current!
    const ctx = canvas.getContext('2d')!
    let raf = 0
    let last = 0
    let frame = 0
    let items: LoveParticle[] = []
    let w = 0
    let h = 0

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const base = w < 500 ? 15 : 20
      const cellW = base * 5.6
      const cellH = base * 2.5
      const rows = Math.ceil(h / cellH) + 1
      const cols = Math.ceil(w / cellW) + 1

      items = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          items.push({
            x: c * cellW + (r % 2 ? cellW / 2 : 0) + rand(-cellW * 0.12, cellW * 0.12),
            y: r * cellH + rand(-cellH * 0.15, cellH * 0.15),
            word: pick(WORDS),
            rgb: hexToRgb(pick(LOVE_COLORS)),
            size: base * rand(0.85, 1.15),
            alpha: 0,
            flicker: rand(0, Math.PI * 2),
            delay:
              (LOVE_START_DELAY_MS / 1000) * 60 +
              rand(0, Math.max(0, (LOVE_APPEAR_MS / 1000) * 60 - 18)),
          })
        }
      }
      frame = 0
    }
    build()
    window.addEventListener('resize', build)

    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1
      last = now
      frame += dt

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      ctx.clearRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const p of items) {
        if (frame > p.delay && p.alpha < 255) {
          p.alpha = Math.min(255, p.alpha + (14 + Math.random() * 4) * dt)
        }
        const flick =
          p.alpha >= 255
            ? 1 - LOVE_FLICKER + LOVE_FLICKER * Math.sin(frame * 0.04 + p.flicker)
            : 1

        const a = (p.alpha / 255) * flick * LOVE_MAX_ALPHA
        if (a <= 0.001) continue

        // Transparenz steckt direkt in der Farbe (gilt dadurch auch für den Glow)
        const col = `rgba(${p.rgb},${a.toFixed(3)})`
        ctx.globalAlpha = 1
        ctx.font = `bold ${p.size}px Arial, sans-serif`
        ctx.fillStyle = col
        ctx.shadowColor = col
        ctx.shadowBlur = LOVE_GLOW
        ctx.fillText(p.word, p.x, p.y)
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', build)
    }
  }, [scrolled])

  return (
    <div className="app">
      <div
        className={`track ${scrolled ? 'track--down' : ''}`}
        style={{ transitionDuration: `${SCROLL_MS}ms` }}
      >
        <div className="intro-screen">
          <canvas ref={canvasRef} className="heart-canvas" />
        </div>

        <section className={`birthday ${revealed ? 'birthday--visible' : ''}`}>
          <canvas ref={loveCanvasRef} className="love-canvas" aria-hidden="true" />

          <h2 className="birthday-text">
            Alles Gute
            <br />
            zum 19.
            <br />
            Geburtstag
            <br />
            <span>Elena</span>
          </h2>
        </section>
      </div>
    </div>
  )
}

export default App
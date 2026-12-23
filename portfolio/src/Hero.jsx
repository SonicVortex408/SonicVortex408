import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { GH, MOTION_OK } from './links'

/* A 3D field of neurons. The pointer excites nearby ones, and the
   excitation travels along the connections. Scrolling flies through it. */
function startField(canvas, state) {
  const ctx = canvas.getContext('2d')
  const still = !matchMedia(MOTION_OK).matches
  const N = innerWidth < 700 ? 90 : 170
  const pts = Array.from({ length: N }, () => ({
    x: (Math.random() - 0.5) * 2600, y: (Math.random() - 0.5) * 1700, z: Math.random() * 1500,
    r: Math.random() < 0.15 ? 9 : 4, c: Math.random() < 0.35 ? '192,166,232' : '61,139,255', heat: 0,
  }))
  const links = []
  pts.forEach((p, i) => {
    pts.map((q, j) => [Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z), j])
      .sort((a, b) => a[0] - b[0]).slice(1, 4)
      .forEach(([, j]) => { if (i < j || !links.some(l => l.a === j && l.b === i)) links.push({ a: i, b: j }) })
  })
  let w, h, dpr, raf = 0, visible = true, last = performance.now(), nextFire = 0
  const pulses = []
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
  }
  const fire = (i, energy) => {
    pts[i].heat = Math.max(pts[i].heat, energy)
    if (energy < 0.25 || pulses.length > 90) return
    links.forEach(l => {
      if (l.a === i || l.b === i) pulses.push({ from: i, to: l.a === i ? l.b : l.a, t: 0, energy: energy * 0.72 })
    })
  }
  const draw = now => {
    const dt = Math.min(now - last, 50) / 1000; last = now
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h)
    const ang = still ? 0.2 : now * 0.00004 + state.mx * 0.16, ca = Math.cos(ang), sa = Math.sin(ang)
    const cx = w * (w < 700 ? 0.6 : 0.68), cy = h * 0.46, f = 760, cam = state.scroll * 1500
    for (const p of pts) {
      const zc = p.z - 750, x = p.x * ca - zc * sa, z = p.x * sa + zc * ca + 1500 - cam
      p.s = z > 60 ? f / z : 0; p.sx = cx + x * p.s; p.sy = cy + (p.y + state.my * -60) * p.s
      p.heat *= Math.exp(-dt * 1.6)
    }
    if (!still && now > nextFire) {
      nextFire = now + 420
      let best = -1, bd = 170
      if (state.over) pts.forEach((p, i) => { const d = Math.hypot(p.sx - state.px, p.sy - state.py); if (p.s && d < bd) { bd = d; best = i } })
      fire(best >= 0 ? best : Math.floor(Math.random() * N), 1)
    }
    ctx.lineCap = 'round'
    for (const l of links) {
      const a = pts[l.a], b = pts[l.b]; if (!a.s || !b.s) continue
      const o = Math.min(0.55, 0.26 * Math.min(a.s, b.s) * 1.6 + (a.heat + b.heat) * 0.25)
      ctx.strokeStyle = `rgba(142,155,224,${o})`; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke()
    }
    for (let k = pulses.length - 1; k >= 0; k--) {
      const q = pulses[k]; q.t += dt * 2.2
      const a = pts[q.from], b = pts[q.to], t0 = Math.max(0, q.t - 0.3), t1 = Math.min(1, q.t)
      if (a.s && b.s) {
        ctx.strokeStyle = `rgba(242,244,250,${q.energy})`; ctx.lineWidth = 2.5
        ctx.beginPath(); ctx.moveTo(a.sx + (b.sx - a.sx) * t0, a.sy + (b.sy - a.sy) * t0)
        ctx.lineTo(a.sx + (b.sx - a.sx) * t1, a.sy + (b.sy - a.sy) * t1); ctx.stroke()
      }
      if (q.t >= 1) { pulses.splice(k, 1); if (pts[q.to].heat < 0.3) fire(q.to, q.energy) }
    }
    for (const p of pts) {
      if (!p.s) continue
      const r = p.r * p.s * (1 + p.heat * 0.9)
      if (p.r > 5 || p.heat > 0.1) {
        const R = r * 6, g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, R)
        g.addColorStop(0, `rgba(${p.c},${0.3 + p.heat * 0.45})`); g.addColorStop(1, `rgba(${p.c},0)`)
        ctx.fillStyle = g; ctx.fillRect(p.sx - R, p.sy - R, R * 2, R * 2)
      }
      ctx.fillStyle = `rgba(${p.heat > 0.5 ? '242,244,250' : p.c},${Math.min(1, 0.35 + p.s * 0.8)})`
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7); ctx.fill()
    }
    raf = visible && !still ? requestAnimationFrame(draw) : 0
  }
  size(); raf = requestAnimationFrame(draw)
  const onSize = () => { size(); if (still) requestAnimationFrame(draw) }
  addEventListener('resize', onSize)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(draw) }
  })
  io.observe(canvas)
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', onSize); io.disconnect() }
}

export default function Hero() {
  const root = useRef(null), canvas = useRef(null)
  const state = useRef({ mx: 0, my: 0, px: 0, py: 0, over: false, scroll: 0 })
  useEffect(() => startField(canvas.current, state.current), [])
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const split = SplitText.create('.hero h1', { type: 'lines,chars', mask: 'lines' })
      gsap.from(split.chars, { yPercent: 110, rotate: 8, duration: 1.1, ease: 'power4.out', stagger: 0.022 })
      gsap.from('.hero-sub', { opacity: 0, y: 24, duration: 0.9, delay: 0.75, ease: 'power3.out' })
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=85%', scrub: 0.6, pin: true } })
        .to(state.current, { scroll: 1, ease: 'power1.in', duration: 1 }, 0)
        .to('.hero-copy', { scale: 1.5, opacity: 0, ease: 'power2.in', duration: 0.55 }, 0)
        .to(canvas.current, { opacity: 0, duration: 0.2 }, 0.8)
    })
  }, { scope: root })
  const move = e => {
    const r = root.current.getBoundingClientRect(), s = state.current
    s.px = e.clientX - r.left; s.py = e.clientY - r.top; s.over = true
    gsap.to(s, { mx: s.px / r.width - 0.5, my: s.py / r.height - 0.5, duration: 0.8, overwrite: 'auto' })
  }
  return (
    <header className="hero" ref={root} onPointerMove={move} onPointerLeave={() => { state.current.over = false }}>
      <canvas ref={canvas} aria-hidden="true" />
      <nav>
        <b>Riya Pataskar</b>
        <span><a href="#work">Work</a><a href={GH} target="_blank" rel="noreferrer">GitHub</a><a href="#contact">Contact</a></span>
      </nav>
      <div className="hero-copy">
        <h1>Hello, I’m a builder of intelligent things.</h1>
        <p className="hero-sub">AI Engineer &amp; Product Developer in the making, from Mumbai. Scroll to play with what I’ve built.</p>
      </div>
    </header>
  )
}

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { GH, MOTION_OK } from './links'

const Film = () => (
  <g className="film">{[...Array(8)].map((_, i) => (
    <g key={i} transform={`translate(${i * 150 - 60} 90)`}>
      <rect width="150" height="180" fill="#0C1336" /><rect x="8" y="34" width="134" height="112" rx="6" fill={['#3D8BFF', '#5B62D9', '#C0A6E8', '#2F56C9'][i % 4]} />
      <circle cx={34 + (i % 4) * 26} cy={118 - (i % 4) * 18} r="15" fill="#F2F4FA" />
      {[0, 1, 2, 3].map(j => [10, 156].map(y => <rect key={j + '-' + y} x={10 + j * 37} y={y} width="18" height="14" rx="3" fill="#C9D3FF" />))}
    </g>))}</g>
)
const Bloom = () => (
  <><g className="bloom">{[...Array(8)].map((_, i) => <path key={i} transform={`rotate(${i * 45} 210 180)`} d="M210 168C168 128 176 66 210 48C244 66 252 128 210 168Z" fill={i % 2 ? '#C0A6E8' : '#3D8BFF'} />)}</g>
    <circle cx="210" cy="180" r="52" fill="#070C22" /><path d="M196 158l-22 22 22 22M224 158l22 22-22 22" fill="none" stroke="#F2F4FA" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></>
)
const Globe = () => (
  <g fill="none" stroke="#3D8BFF" strokeWidth="3"><circle cx="210" cy="180" r="128" fill="#0E1846" />{[26, 66, 102].map(r => <ellipse key={r} className="mer" cx="210" cy="180" rx={r} ry="128" />)}
    <path d="M90 136Q210 154 330 136M82 180Q210 198 338 180M90 224Q210 242 330 224" /><path className="route" d="M118 234C150 118 250 92 306 136" stroke="#C0A6E8" strokeWidth="8" strokeLinecap="round" /><circle cx="306" cy="136" r="14" fill="#F2F4FA" /></g>
)
const LAB = [
  { n: 'Animatix', t: 'An AI filmmaking platform that turns scripts into animated films.', A: Film },
  { n: 'CuteCode', t: 'Learning to code as a series of interactive missions, set in CODE BLOOM.', A: Bloom },
  { n: 'Meridian', t: 'GRE and TOEFL preparation with realistic exam simulations and personal analytics.', A: Globe },
]

export function Lab() {
  const [open, setOpen] = useState(0), root = useRef(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.to('.film', { x: -600, duration: 16, ease: 'none', repeat: -1 })
      gsap.to('.bloom', { rotate: 360, svgOrigin: '210 180', duration: 36, ease: 'none', repeat: -1 })
      gsap.to('.mer', { attr: { rx: i => [66, 102, 126][i] }, duration: 2.4, ease: 'none', repeat: -1 })
    })
  }, { scope: root })
  return (
    <section className="lab wrap" ref={root}>
      <h2>Still in the lab</h2>
      <p className="lede">Private for now. Open one to see what it’s becoming.</p>
      <div className="tiles">
        {LAB.map(({ n, t, A }, i) => (
          <motion.button key={n} type="button" className="tile" aria-expanded={open === i} onClick={() => setOpen(i)} onPointerEnter={e => e.pointerType === 'mouse' && setOpen(i)}
            animate={{ flexGrow: open === i ? 2.3 : 1 }} transition={{ type: 'spring', stiffness: 170, damping: 24 }}>
            <svg viewBox="0 0 420 360" preserveAspectRatio={A === Film ? "xMidYMid slice" : "xMidYMid meet"} aria-hidden="true"><A /></svg>
            <strong>{n}</strong>
            <motion.span initial={false} animate={{ opacity: open === i ? 1 : 0, height: open === i ? 'auto' : 0 }}><span>{t}</span></motion.span>
          </motion.button>
        ))}
      </div>
      <dl className="wins">
        <div><dt>2nd Prize</dt><dd>Bid To Build Hackathon</dd></div>
        <div><dt>6th Place</dt><dd>Configure 2026 Mobility Hackathon, with LiveLane</dd></div>
        <div><dt>Shortlisted</dt><dd>INNOVATE INDIA Hackathon 2026, Round 1, presenting ZIA</dd></div>
      </dl>
    </section>
  )
}

function Magnet({ children, ...p }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 }), y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 })
  const move = e => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.3); y.set((e.clientY - r.top - r.height / 2) * 0.4)
  }
  return <motion.a {...p} style={{ x, y }} whileTap={{ scale: 0.95 }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}>{children}</motion.a>
}

export function Contact() {
  const root = useRef(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const s = SplitText.create('.contact h2', { type: 'words,chars' })
      gsap.from(s.chars, { opacity: 0, x: () => gsap.utils.random(-320, 320), y: () => gsap.utils.random(-220, 220), rotate: () => gsap.utils.random(-120, 120), stagger: { each: 0.012, from: 'random' }, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 10%', scrub: 0.8 } })
    })
  }, { scope: root })
  return (
    <footer className="contact" id="contact" ref={root}>
      <h2>Let’s build something intelligent.</h2>
      <p>I’m open to internships, research collaborations and ambitious product ideas.</p>
      <p className="magnets">
        <Magnet className="btn" href="https://www.linkedin.com/in/riya-pataskar-8550a1262/" target="_blank" rel="noreferrer">LinkedIn</Magnet>
        <Magnet className="btn wist" href="mailto:riyapataskar@gmail.com">Email me</Magnet>
        <Magnet className="btn ghost" href={GH} target="_blank" rel="noreferrer">GitHub</Magnet>
      </p>
    </footer>
  )
}

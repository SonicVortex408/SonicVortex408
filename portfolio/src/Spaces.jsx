import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react'
import { Links, MOTION_OK } from './links'
import floors from './img/floors.webp'

const ROOMS = [
  { name: 'Lecture Hall 3', note: 'Bench seating for 75 and a smart board', c: '#C0A6E8' },
  { name: 'Library', note: 'First floor, quiet', c: '#8FB6FF' },
  { name: 'AutoCAD Lab', note: 'Third floor, computers', c: '#F2C9A8' },
  { name: 'Conference Room', note: 'First floor', c: '#A9DCC3' },
  { name: 'Seminar Hall', note: 'Second floor', c: '#E9B4C9' },
]

function Card({ room, depth, onDone }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-220, 220], [-16, 16])
  const yes = useTransform(x, [20, 110], [0, 1]), no = useTransform(x, [-110, -20], [1, 0])
  const top = depth === 0
  return (
    <motion.div className="room" style={{ x, rotate, background: room.c, zIndex: 9 - depth }} drag={top ? 'x' : false}
      dragSnapToOrigin dragElastic={0.9} dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 90 || Math.abs(i.velocity.x) > 500) onDone(i.offset.x > 0) }}
      initial={{ scale: 0.8, y: 60, opacity: 0 }} animate={{ scale: 1 - depth * 0.06, y: depth * 20, opacity: 1 }}
      variants={{ gone: right => ({ x: right ? 460 : -460, opacity: 0, transition: { duration: 0.28 } }) }} exit="gone"
      transition={{ type: 'spring', stiffness: 300, damping: 26 }} aria-hidden={!top}>
      <motion.b className="stamp yes" style={{ opacity: yes }}>Booked</motion.b>
      <motion.b className="stamp no" style={{ opacity: no }}>Skip</motion.b>
      <strong>{room.name}</strong><span>{room.note}</span>
    </motion.div>
  )
}

export default function Spaces() {
  const root = useRef(null)
  const [n, setN] = useState(0), [right, setRight] = useState(true), [booked, setBooked] = useState(null)
  const done = r => { setRight(r); if (r) setBooked(ROOMS[n % ROOMS.length].name); setN(v => v + 1) }
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(root.current, { clipPath: 'inset(0% 7% 0% 7% round 60px)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 15%', scrub: true } })
      gsap.fromTo('.floors', { yPercent: 12, scale: 1.12 }, { yPercent: -8, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
    })
  }, { scope: root })
  return (
    <section className="spaces" ref={root}>
      <img className="floors" src={floors} alt="" loading="lazy" />
      <div className="wrap split">
        <div>
          <h2>XIE Spaces</h2>
          <p>A live map of every room on my campus, with a conflict engine that explains its decisions. Swipe right to book, left to skip.</p>
          <Links code="codecraft-b2b" />
        </div>
        <div className="deck-side">
          <div className="deck">
            <AnimatePresence custom={right}>
              {[0, 1, 2].map(d => <Card key={n + d} room={ROOMS[(n + d) % ROOMS.length]} depth={d} onDone={done} />)}
            </AnimatePresence>
          </div>
          <p className="deck-btns">
            <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={() => done(false)}>Skip</motion.button>
            <motion.button type="button" whileTap={{ scale: 0.92 }} className="book" onClick={() => done(true)}>Book it</motion.button>
          </p>
          <p className="booked" aria-live="polite">{booked ? `${booked} is yours.` : '\u00a0'}</p>
        </div>
      </div>
    </section>
  )
}

import { useRef, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react'
import { Links } from './links'
import headphones from './img/headphones.webp'
import earbuds from './img/earbuds.webp'
import speaker from './img/speaker.webp'
import watch from './img/watch.webp'

// Sample data from the ZIA Nexus catalogue
const ITEMS = [
  { id: 'a', name: 'Aero ANC Headphones', price: 249, img: headphones, specs: ['40 h battery', 'Adaptive noise cancelling', 'Rated 4.9'] },
  { id: 'b', name: 'Nova Wireless Earbuds', price: 179, img: earbuds, specs: ['8 h + 24 h with case', 'Hybrid noise cancelling', 'Rated 4.6'] },
  { id: 'c', name: 'Pulse Portable Speaker', price: 129, img: speaker, specs: ['18 h battery', 'Waterproof, IP67', 'Rated 4.7'] },
  { id: 'd', name: 'Chrono One Smartwatch', price: 399, img: watch, specs: ['7 day battery', 'ECG and SpO2', 'Rated 4.8'] },
]
const spring = { type: 'spring', stiffness: 260, damping: 30 }

export default function Zia() {
  const [trail, setTrail] = useState([])
  const [pair, setPair] = useState(null)
  const [inside, setInside] = useState(false)
  const box = useRef(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 22 }), sy = useSpring(y, { stiffness: 180, damping: 22 })

  // Going A, B, A, B means the shopper is stuck between two products
  const look = id => {
    if (pair) return
    const t = trail[trail.length - 1] === id ? trail : [...trail, id].slice(-4)
    const [p, q, r, s] = t
    if (t.length === 4 && p === r && q === s) { setPair([p, q]); setTrail([]) } else setTrail(t)
  }
  const move = e => {
    const r = box.current.getBoundingClientRect()
    x.set(e.clientX - r.left); y.set(e.clientY - r.top); setInside(e.pointerType === 'mouse')
  }
  const last = trail.slice(-2)
  const wobble = trail.length >= 3 && trail[trail.length - 1] === trail[trail.length - 3]
  const status = pair ? 'You were stuck between these two, so the shop lined them up.'
    : wobble ? 'You’re going back and forth. Once more.'
    : 'Look at one product, then another, and go back and forth between them.'
  const shown = pair ? ITEMS.filter(i => pair.includes(i.id)) : ITEMS
  return (
    <section className="zia wrap">
      <div className="split">
        <h2>ZIA Nexus</h2>
        <div>
          <p>A shop that notices hesitation through your webcam and steps in to help. Here your pointer stands in for your gaze.</p>
          <Links demo="https://zia-nexus.vercel.app" code="zia-nexus" />
        </div>
      </div>
      <div className="shop" ref={box} onPointerMove={move} onPointerLeave={() => setInside(false)}>
        <p className="status" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={status} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>{status}</motion.span>
          </AnimatePresence>
        </p>
        <motion.div layout className={pair ? 'goods pair' : 'goods'} transition={spring}>
          <AnimatePresence mode="popLayout">
            {shown.map(i => (
              <motion.button key={i.id} layout type="button" className={`good ${last.includes(i.id) ? 'seen' : ''}`}
                onPointerEnter={e => e.pointerType === 'mouse' && look(i.id)} onClick={() => look(i.id)} onFocus={() => look(i.id)}
                exit={{ opacity: 0, scale: 0.7 }} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
                <motion.img layout="position" src={i.img} alt="" transition={spring} />
                <motion.span layout="position" className="info" transition={spring}>
                  <strong>{i.name}</strong><span>${i.price}</span>
                  {pair && i.specs.map((s, k) => (
                    <motion.span key={s} className="spec" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.22 + k * 0.08 }}>{s}</motion.span>
                  ))}
                </motion.span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
        {pair && <button type="button" className="btn" onClick={() => setPair(null)}>Back to the shop</button>}
        <motion.i className="gaze" style={{ x: sx, y: sy }} animate={{ opacity: inside ? 1 : 0, scale: wobble ? 1.5 : 1 }} aria-hidden="true" />
      </div>
    </section>
  )
}

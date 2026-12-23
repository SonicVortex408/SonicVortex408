import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Links, MOTION_OK } from './links'
import s1 from './img/asha1.webp'
import s2 from './img/asha2.webp'
import s3 from './img/asha3.webp'

const SAID = [['Sunita Devi,', 1], ['ward 4,', 1], ['saat mahine', 1], ['pregnant,', 1], ['BP 150 by 95,', 2], ['sar dard hai,', 1], ['Monday ko PHC', 1], ['jaane bola.', 0]]

export default function AshaVaani() {
  const root = useRef(null)
  useGSAP(() => {
    gsap.matchMedia().add({ ok: MOTION_OK, wide: '(min-width: 800px)' }, ctx => {
      if (!ctx.conditions.ok) return
      const spread = ctx.conditions.wide ? 64 : 58
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.av-stage', start: 'top top', end: '+=200%', scrub: 0.6, pin: true } })
      tl.from('.said span', { opacity: 0.16, stagger: 0.16, duration: 0.3, ease: 'none' }, 0)
        .fromTo('.ph2', { xPercent: 0, rotate: 0, scale: 0.86 }, { xPercent: -spread, rotate: -9, scale: 0.92, duration: 0.8, ease: 'power2.out' }, 0.5)
        .fromTo('.ph3', { xPercent: 0, rotate: 0, scale: 0.86 }, { xPercent: spread, rotate: 9, scale: 0.92, duration: 0.8, ease: 'power2.out' }, 0.95)
        .fromTo('.said .risk', { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.4, ease: 'none' }, 0.95)
        .to({}, { duration: 0.35 })
    })
  }, { scope: root })
  return (
    <section className="asha" ref={root}>
      <div className="av-stage wrap">
        <div>
          <h2>AshaVaani</h2>
          <p>ASHA health workers speak the visit in their own language. It becomes a structured record, and risky cases are flagged on the spot, even offline.</p>
          <blockquote className="said" lang="hi-Latn">
            {SAID.map(([w, k]) => <span key={w} className={k === 2 ? 'risk' : ''}>{w} </span>)}
          </blockquote>
          <Links demo="https://ashavaani-nine.vercel.app" code="AshaVaani" />
        </div>
        <div className="phones">
          <img className="ph2" src={s2} alt="The spoken visit filled into a form" />
          <img className="ph3" src={s3} alt="A red high-risk alert for high blood pressure in pregnancy" />
          <img className="ph1" src={s1} alt="AshaVaani listening to a health worker" />
        </div>
      </div>
    </section>
  )
}

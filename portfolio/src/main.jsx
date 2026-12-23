import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { useGSAP } from '@gsap/react'
import '@fontsource-variable/bricolage-grotesque'
import './style.css'
import Hero from './Hero'
import Keystone from './Keystone'
import Zia from './Zia'
import LiveLane from './LiveLane'
import AshaVaani from './AshaVaani'
import Spaces from './Spaces'
import { Lab, Contact } from './Closing'

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, useGSAP)

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <Hero />
    <main id="work">
      <Keystone />
      <Zia />
      <LiveLane />
      <AshaVaani />
      <Spaces />
      <Lab />
    </main>
    <Contact />
  </MotionConfig>,
)

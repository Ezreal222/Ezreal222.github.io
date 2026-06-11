import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Contact from './components/Contact'
import Footer from './components/Footer'
import AuroraBackground from './components/AuroraBackground'
import SmoothScroll from './components/SmoothScroll'
import Cursor from './components/Cursor'
import Marquee from './components/Marquee'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div className="relative min-h-screen text-text-primary">
          <AuroraBackground />
          <Cursor />
          <div className="relative z-10">
            <Navbar />
            <main>
              <Hero />

              {/* Velocity-aware divider strip */}
              <Marquee
                items={['SOFTWARE ENGINEER', 'FULL-STACK', 'CLOUD', 'BLOCKCHAIN', 'SYSTEMS']}
                baseVelocity={2.4}
                className="py-6 border-y border-white/5 -rotate-1"
              />

              <About />
              <Skills />
              <Experience />
              <Projects />

              {/* Second strip, reversed direction */}
              <Marquee
                items={['OPEN TO WORK', 'NEW YORK', 'LET’S TALK', 'SAY HI']}
                baseVelocity={-2.0}
                className="py-6 border-y border-white/5 rotate-1"
              />

              <Contact />
            </main>
            <Footer />
          </div>
        </div>
      </SmoothScroll>
    </MotionConfig>
  )
}

export default App

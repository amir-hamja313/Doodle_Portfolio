import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';

export function App() {
  const shellRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-stage', {
          opacity: 0.42,
          scale: 0.975,
          y: -24,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'top top',
            scrub: 0.75,
          },
        });
      });
    },
    { scope: shellRef },
  );

  return (
    <div id="top" className="page-shell" ref={shellRef}>
      <a href="#hero-heading" className="skip-link visually-hidden">
        Skip to content
      </a>
      <div className="hero-stage">
        <SiteHeader />
        <HeroSection />
      </div>
      <AboutSection />
    </div>
  );
}

export default App;

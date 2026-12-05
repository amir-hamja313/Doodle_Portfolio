import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';

export function App() {
  const shellRef = useRef<HTMLDivElement>(null);
  const homeInnerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!homeInnerRef.current) return;

        gsap.to(homeInnerRef.current, {
          opacity: 0.35,
          scale: 0.97,
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'top top',
            scrub: true,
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

      <div className="home-layer">
        <div className="home-layer__inner" ref={homeInnerRef}>
          <SiteHeader />
          <HeroSection />
        </div>
      </div>

      <AboutSection />
    </div>
  );
}

export default App;

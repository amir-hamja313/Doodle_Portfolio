import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';

export function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const homeLayerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!homeLayerRef.current) return;

        gsap.to(homeLayerRef.current, {
          opacity: 0.45,
          scale: 0.97,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-section',
            start: 'top bottom',
            end: 'top top',
            scrub: true,
          },
        });
      });
    },
    { scope: appRef },
  );

  return (
    <div id="top" ref={appRef}>
      <a href="#hero-heading" className="skip-link visually-hidden">
        Skip to content
      </a>

      <div ref={homeLayerRef} className="home-layer page-shell">
        <SiteHeader />
        <HeroSection />
      </div>

      <AboutSection />
    </div>
  );
}

export default App;

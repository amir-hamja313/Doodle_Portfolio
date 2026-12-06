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
          opacity: 0.35,
          scale: 0.965,
          y: -36,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'top top',
            scrub: 0.75,
          },
        });

        gsap.fromTo(
          '#about',
          {
            clipPath: 'inset(7% 3.5% 0% 3.5% round 22px)',
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'power2.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: '#about',
              start: 'top bottom',
              end: 'top 14%',
              scrub: 0.7,
            },
          },
        );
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

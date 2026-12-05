import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';

gsap.registerPlugin(ScrollToPlugin);

export function App() {
  const shellRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const aboutEl = document.getElementById('about');
        if (!aboutEl) return;

        let lastScrollY = window.scrollY;
        let isAutoScrolling = false;

        const scrollToTarget = (targetY: number) => {
          isAutoScrolling = true;
          gsap.to(window, {
            scrollTo: { y: targetY, autoKill: false },
            duration: 0.85,
            ease: 'power3.inOut',
            overwrite: 'auto',
            onComplete: () => {
              lastScrollY = window.scrollY;
              isAutoScrolling = false;
            },
          });
        };

        const handleScroll = () => {
          if (isAutoScrolling) return;

          const currentY = window.scrollY;
          const aboutTop = aboutEl.offsetTop;
          const delta = currentY - lastScrollY;

          if (delta > 0 && currentY > 24 && currentY < aboutTop - 12) {
            scrollToTarget(aboutTop);
          } else if (delta < 0 && currentY < aboutTop - 24 && currentY > 12) {
            scrollToTarget(0);
          }

          lastScrollY = currentY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
          window.removeEventListener('scroll', handleScroll);
        };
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

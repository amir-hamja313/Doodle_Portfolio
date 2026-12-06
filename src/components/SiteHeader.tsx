import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface NavItem {
  label: string;
  href: string;
  pending?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#top' },
  { label: 'About', href: '#about' },
  { label: 'Connect', href: '#pending-connect', pending: true },
  { label: 'Projects', href: '#pending-projects', pending: true },
];

export function SiteHeader() {
  const [inAbout, setInAbout] = useState(false);

  useEffect(() => {
    const updateActiveSection = () => {
      const workflowTrigger = ScrollTrigger.getById('workflow-stage-01');
      if (workflowTrigger) {
        if (workflowTrigger.progress > 0.4) {
          setInAbout(true);
          return;
        }
        if (workflowTrigger.progress > 0.19) {
          setInAbout(false);
          return;
        }
      }

      const workflowMobileTrigger = ScrollTrigger.getById('workflow-stage-mobile');
      if (workflowMobileTrigger && workflowMobileTrigger.progress > 0) {
        setInAbout(workflowMobileTrigger.progress > 0.13);
        return;
      }

      const refineEl = document.getElementById('workflow-refine');
      if (refineEl && window.innerWidth <= 820) {
        const refineRect = refineEl.getBoundingClientRect();
        if (refineRect.top <= 80) {
          setInAbout(true);
          return;
        }
      }

      const buildEl = document.getElementById('workflow-build');
      if (buildEl && window.innerWidth <= 820) {
        const buildRect = buildEl.getBoundingClientRect();
        if (buildRect.top <= 80) {
          setInAbout(true);
          return;
        }
      }

      const designEl = document.getElementById('workflow-design');
      if (designEl && window.innerWidth <= 820) {
        const designRect = designEl.getBoundingClientRect();
        if (designRect.top <= 80) {
          setInAbout(true);
          return;
        }
      }

      const workflowEl = document.getElementById('workflow');
      if (workflowEl && !workflowTrigger) {
        const workflowRect = workflowEl.getBoundingClientRect();
        if (workflowRect.top <= 80) {
          setInAbout(false);
          return;
        }
      }

      const seqTrigger = ScrollTrigger.getById('about-identity-seq');
      if (seqTrigger) {
        setInAbout(seqTrigger.progress > 0.28);
        return;
      }

      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        const rect = aboutEl.getBoundingClientRect();
        setInAbout(rect.top <= 80);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  const handlePendingClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
  };

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    event.preventDefault();
    const target =
      href === '#top'
        ? 0
        : (ScrollTrigger.getById('about-identity-seq')?.end ?? href);

    gsap.killTweensOf(window);
    gsap.to(window, {
      duration: 1.05,
      scrollTo: { y: target, autoKill: true },
      ease: 'power3.inOut',
    });
  };

  return (
    <header className={`site-header${inAbout ? ' site-header--dark' : ''}`}>
      <nav className="site-nav" aria-label="Primary">
        <ul className="site-nav__list">
          {NAV_ITEMS.map((item) => {
            const isCurrent =
              (item.href === '#top' && !inAbout) ||
              (item.href === '#about' && inAbout);

            return (
              <li key={item.label}>
                {item.pending ? (
                  <a
                    href={item.href}
                    className="site-nav__link site-nav__link--pending"
                    aria-disabled="true"
                    aria-description="Section pending in a later phase"
                    onClick={handlePendingClick}
                  >
                    {item.label}
                  </a>
                ) : (
                  <a
                    href={item.href}
                    className="site-nav__link"
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, item.href)}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

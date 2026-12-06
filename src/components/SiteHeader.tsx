import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface NavItem {
  label: string;
  href: string;
  isCurrent?: boolean;
  pending?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#top', isCurrent: true },
  { label: 'About', href: '#about' },
  { label: 'Connect', href: '#pending-connect', pending: true },
  { label: 'Projects', href: '#pending-projects', pending: true },
];

export function SiteHeader() {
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

    gsap.to(window, {
      duration: 1.05,
      scrollTo: { y: target, autoKill: true },
      ease: 'power3.inOut',
    });
  };

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary">
        <ul className="site-nav__list">
          {NAV_ITEMS.map((item) => (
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
                  aria-current={item.isCurrent ? 'page' : undefined}
                  onClick={(event) => handleNavClick(event, item.href)}
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

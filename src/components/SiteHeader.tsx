import type { MouseEvent } from 'react';

interface NavItem {
  label: string;
  href: string;
  isCurrent?: boolean;
  pending?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#top', isCurrent: true },
  { label: 'About', href: '#pending-about', pending: true },
  { label: 'Connect', href: '#pending-connect', pending: true },
  { label: 'Projects', href: '#pending-projects', pending: true },
];

export function SiteHeader() {
  const handlePendingClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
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

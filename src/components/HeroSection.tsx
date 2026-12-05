import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { DoodleAvatar } from './DoodleAvatar';

const HERO_COPY = {
  note: "hey, I'm Amir Hamja —",
  lineOne: 'Engineer',
  lineTwo: 'Developer',
  lineThree: 'Problem solver',
  subtitle:
    "Building things, learning constantly and exploring what's possible with technology.",
} as const;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const underline = underlineRef.current;
        let underlineLength = 0;

        if (underline) {
          underlineLength = underline.getTotalLength();
          gsap.set(underline, {
            strokeDasharray: underlineLength,
            strokeDashoffset: underlineLength,
          });
        }

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        tl.from('.hero-note', {
          y: 12,
          opacity: 0,
          duration: 0.4,
        })
          .from(
            '.hero-title__inner',
            {
              yPercent: 110,
              duration: 0.65,
              stagger: 0.1,
            },
            '-=0.22',
          )
          .from(
            '.hero-subtitle',
            {
              y: 14,
              opacity: 0,
              duration: 0.45,
            },
            '-=0.35',
          );

        if (underline && underlineLength > 0) {
          tl.to(
            underline,
            {
              strokeDashoffset: 0,
              duration: 0.5,
              ease: 'power2.out',
            },
            '-=0.3',
          );
        }

        tl.from(
          '.hero-doodle',
          {
            scale: 0.75,
            opacity: 0,
            duration: 0.4,
            stagger: 0.08,
            ease: 'back.out(1.6)',
          },
          '-=0.25',
        );
      });
    },
    { scope: heroRef },
  );

  return (
    <main id="content" className="hero-main" ref={heroRef}>
      <section className="hero-grid" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <svg
            className="hero-doodle hero-doodle--circle"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M18 4 C27 4, 33 10, 32 19 C31 28, 24 33, 15 32 C7 31, 3 24, 4 15 C5 8, 12 4, 20 5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <p className="hero-note">{HERO_COPY.note}</p>

          <h1 id="hero-heading" className="hero-title" tabIndex={-1}>
            <span className="hero-title__line">
              <span className="hero-title__inner">{HERO_COPY.lineOne}</span>
            </span>
            <span className="hero-title__line">
              <span className="hero-title__inner">{HERO_COPY.lineTwo}</span>
            </span>
            <span className="hero-title__line hero-title__line--secondary">
              <span className="hero-title__inner">
                <span className="hero-title__emphasis">
                  {HERO_COPY.lineThree}
                  <svg
                    className="hero-underline"
                    viewBox="0 0 220 22"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      ref={underlineRef}
                      className="hero-underline__path"
                      d="M4,15 C55,6 135,5 216,13"
                    />
                  </svg>
                </span>
              </span>
            </span>
          </h1>

          <span className="hero-doodle hero-heading-note" aria-hidden="true">
            <svg
              className="hero-heading-note__arrow"
              viewBox="0 0 28 22"
              fill="none"
            >
              <path
                d="M24 18 C16 17, 10 12, 7 4 M3 9 L6 3 L12 7"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>always curious</span>
          </span>

          <p className="hero-subtitle">{HERO_COPY.subtitle}</p>
        </div>

        <DoodleAvatar trackingContainerRef={heroRef} />
      </section>
    </main>
  );
}

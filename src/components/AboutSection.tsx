import { useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

interface TechItem {
  name: string;
  exploring?: boolean;
}

interface TechCategory {
  title: string;
  items: TechItem[];
}

interface Principle {
  number: string;
  title: string;
  description: string;
}

interface AboutSectionProps {
  heroSlot: ReactNode;
}

const TECH_CATEGORIES: TechCategory[] = [
  {
    title: 'Frontend',
    items: [
      { name: 'HTML5' },
      { name: 'CSS3' },
      { name: 'JavaScript' },
      { name: 'TypeScript' },
      { name: 'React' },
      { name: 'Tailwind CSS' },
      { name: 'GSAP' },
      { name: 'Three.js', exploring: true },
    ],
  },
  {
    title: 'Backend',
    items: [
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'REST APIs' },
      { name: 'JWT Authentication' },
    ],
  },
  {
    title: 'Database & Storage',
    items: [
      { name: 'MongoDB' },
      { name: 'Mongoose' },
      { name: 'Firebase' },
      { name: 'Cloudinary' },
    ],
  },
  {
    title: 'DevOps & Tools',
    items: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Docker', exploring: true },
      { name: 'Vercel' },
      { name: 'Render' },
      { name: 'Postman' },
      { name: 'Linux' },
    ],
  },
];

const PRINCIPLES: Principle[] = [
  {
    number: '01',
    title: 'Curiosity',
    description: 'Always exploring how things work.',
  },
  {
    number: '02',
    title: 'Building',
    description: 'Learning through actual projects.',
  },
  {
    number: '03',
    title: 'Problem Solving',
    description: 'Understanding problems before solving them.',
  },
  {
    number: '04',
    title: 'Growth',
    description: 'Improving one project at a time.',
  },
];

const VERTICAL_LINE_COUNT = 5;

export function AboutSection({ heroSlot }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const frame = frameRef.current;
      if (!section || !stage || !frame) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lines = gsap.utils.toArray<HTMLElement>('.about-line', section);

        gsap.fromTo(
          lines,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 1.15,
            stagger: 0.085,
            ease: 'power3.inOut',
            scrollTrigger: {
              trigger: section,
              start: 'top+=120 top',
              once: true,
            },
          },
        );

        const getClipToSquare = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const rect = frame.getBoundingClientRect();
          const top = Math.max(0, Math.round(rect.top));
          const right = Math.max(0, Math.round(vw - rect.right));
          const bottom = Math.max(0, Math.round(vh - rect.bottom));
          const left = Math.max(0, Math.round(rect.left));
          return `inset(${top}px ${right}px ${bottom}px ${left}px round 2px)`;
        };

        const getHeroScale = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const rect = frame.getBoundingClientRect();
          const base = Math.min(vw, vh);
          return base > 0 ? (rect.width / base) * 0.92 : 0.3;
        };

        gsap.set('.about-identity__frame', { opacity: 0 });
        gsap.set('.about-identity__img', {
          opacity: 0,
          scale: 1.08,
          clipPath: 'inset(100% 0% 0% 0%)',
          filter: 'blur(6px)',
        });
        gsap.set('.about-identity__name--left', {
          opacity: 0,
          x: 42,
          clipPath: 'inset(0% 0% 0% 100%)',
        });
        gsap.set('.about-identity__name--right', {
          opacity: 0,
          x: -42,
          clipPath: 'inset(0% 100% 0% 0%)',
        });

        const seqTl = gsap.timeline({
          scrollTrigger: {
            id: 'about-identity-seq',
            trigger: stage,
            start: 'top top',
            end: '+=185%',
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Stage 1: Entire homepage shrinks proportionally into the central square mask
        seqTl
          .fromTo(
            '.hero-portal',
            { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
            {
              clipPath: getClipToSquare,
              duration: 1.2,
              ease: 'power2.inOut',
            },
          )
          .to(
            '.hero-portal__content',
            {
              scale: getHeroScale,
              duration: 1.2,
              ease: 'power2.inOut',
            },
            '<',
          )
          .to(
            '.about-identity__frame',
            {
              opacity: 1,
              duration: 0.25,
              ease: 'none',
            },
            '-=0.25',
          )
          // Stage 2: Brief settle while homepage rests completely inside the square
          .to({}, { duration: 0.22 })
          // Stage 3: Homepage exits the square, then new avatar reveals inside the same frame
          .to('.hero-portal__content', {
            opacity: 0,
            filter: 'blur(6px)',
            duration: 0.35,
            ease: 'power2.in',
          })
          .to('.about-identity__img', {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px)',
            duration: 0.65,
            ease: 'power3.out',
          })
          .set('.hero-portal', { pointerEvents: 'none' })
          // Stage 4: AMIR and HAMJA flank the square frame to settle the final composition
          .to(
            '.about-identity__name--left',
            {
              opacity: 1,
              x: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.55,
              ease: 'power3.out',
            },
            '-=0.35',
          )
          .to(
            '.about-identity__name--right',
            {
              opacity: 1,
              x: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.55,
              ease: 'power3.out',
            },
            '<',
          )
          .to({}, { duration: 0.2 });

        const revealBlocks = gsap.utils.toArray<HTMLElement>('.about-reveal', section);

        revealBlocks.forEach((block) => {
          gsap.fromTo(
            block,
            {
              opacity: 0,
              y: 26,
              filter: 'blur(6px)',
            },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'filter,transform',
              scrollTrigger: {
                trigger: block,
                start: 'top 86%',
                once: true,
              },
            },
          );
        });
      });

      return () => {
        ScrollTrigger.getAll().forEach((trigger) => {
          if (trigger.trigger && section.contains(trigger.trigger as Node)) {
            trigger.kill();
          }
        });
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="about-lines" aria-hidden="true">
        {Array.from({ length: VERTICAL_LINE_COUNT }, (_, index) => (
          <span key={index} className="about-line" />
        ))}
      </div>

      <div ref={stageRef} className="about-identity-stage">
        {heroSlot}

        <div className="about-identity" aria-label="Amir Hamja">
          <span
            className="about-identity__name about-identity__name--left"
            aria-hidden="true"
          >
            AMIR
          </span>

          <div ref={frameRef} className="about-identity__frame">
            <img
              src="/assets/amir_hamja_avatar.svg"
              alt="Amir Hamja portrait"
              className="about-identity__img"
            />
          </div>

          <span
            className="about-identity__name about-identity__name--right"
            aria-hidden="true"
          >
            HAMJA
          </span>
        </div>
      </div>

      <div className="about-inner">
        <div className="about-intro about-reveal">
          <div className="about-intro__heading-col">
            <p className="about-eyebrow">about —</p>
            <h2 id="about-heading" className="about-heading">
              Curious about how things work.
            </h2>
          </div>
          <p className="about-lead">
            I&apos;m an engineer and developer interested in building software,
            exploring new technologies and solving problems. Currently focused
            on full-stack web development and expanding my technical skills.
          </p>
        </div>

        <div className="about-block about-reveal">
          <div className="about-block__header">
            <h3 className="about-block__title">Tech Stack</h3>
            <p className="about-block__note">currently used &amp; exploring</p>
          </div>

          <div className="stack-grid">
            {TECH_CATEGORIES.map((category) => (
              <div key={category.title} className="stack-category">
                <h4 className="stack-category__title">{category.title}</h4>
                <ul className="stack-list">
                  {category.items.map((item) => (
                    <li
                      key={item.name}
                      className={`stack-item${
                        item.exploring ? ' stack-item--exploring' : ''
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.exploring ? (
                        <span className="stack-item__tag">exploring</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="about-block about-reveal">
          <div className="about-block__header">
            <h3 className="about-block__title">Developer Principles</h3>
          </div>

          <ul className="principles-grid">
            {PRINCIPLES.map((principle) => (
              <li key={principle.title} className="principle-item">
                <span className="principle-item__num" aria-hidden="true">
                  {principle.number}
                </span>
                <h4 className="principle-item__title">{principle.title}</h4>
                <p className="principle-item__desc">{principle.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

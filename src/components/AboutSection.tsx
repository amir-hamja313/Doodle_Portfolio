import { useRef } from 'react';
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

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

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
              start: 'top 82%',
              once: true,
            },
          },
        );

        const identityTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.about-identity',
            start: 'top 78%',
            once: true,
          },
        });

        identityTl
          .fromTo(
            '.about-identity__frame',
            { clipPath: 'inset(100% 0% 0% 0%)', scale: 0.92 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'clipPath,transform',
            },
          )
          .fromTo(
            '.about-identity__img',
            { scale: 1.1 },
            {
              scale: 1,
              duration: 0.95,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            '<',
          )
          .fromTo(
            '.about-identity__name--left',
            { x: 40, opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' },
            {
              x: 0,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'clipPath,transform',
            },
            '-=0.6',
          )
          .fromTo(
            '.about-identity__name--right',
            { x: -40, opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' },
            {
              x: 0,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'clipPath,transform',
            },
            '<',
          );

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

      <div className="about-inner">
        <div className="about-identity" aria-label="Amir Hamja">
          <span
            className="about-identity__name about-identity__name--left"
            aria-hidden="true"
          >
            AMIR
          </span>

          <div className="about-identity__frame">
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

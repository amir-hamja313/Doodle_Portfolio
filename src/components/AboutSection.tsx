import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

interface TechItem {
  name: string;
  status?: 'using' | 'learning';
}

interface TechCategory {
  title: string;
  items: TechItem[];
}

interface Principle {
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
      { name: 'Three.js', status: 'learning' },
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
      { name: 'Docker', status: 'learning' },
      { name: 'Vercel' },
      { name: 'Render' },
      { name: 'Postman' },
      { name: 'Linux' },
    ],
  },
];

const PRINCIPLES: Principle[] = [
  {
    title: 'Curiosity',
    description: 'Always exploring how things work.',
  },
  {
    title: 'Building',
    description: 'Learning through actual projects.',
  },
  {
    title: 'Problem Solving',
    description: 'Understanding problems before solving them.',
  },
  {
    title: 'Growth',
    description: 'Improving one project at a time.',
  },
];

export function AboutSection() {
  const aboutRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (bgRef.current && aboutRef.current) {
          gsap.fromTo(
            bgRef.current,
            { clipPath: 'inset(0 0 100% 0)' },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 1.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: aboutRef.current,
                start: 'top 85%',
                once: true,
              },
            },
          );
        }

        const revealGroups = gsap.utils.toArray<HTMLElement>('.about-reveal-group');
        revealGroups.forEach((group) => {
          const targets = group.querySelectorAll<HTMLElement>('.about-reveal');
          if (targets.length === 0) return;

          gsap.fromTo(
            targets,
            {
              opacity: 0,
              y: 18,
              filter: 'blur(6px)',
            },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.65,
              stagger: 0.08,
              ease: 'power2.out',
              clearProps: 'filter',
              scrollTrigger: {
                trigger: group,
                start: 'top 84%',
                once: true,
              },
            },
          );
        });
      });
    },
    { scope: aboutRef },
  );

  return (
    <section
      id="about"
      ref={aboutRef}
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div ref={bgRef} className="about-bg" aria-hidden="true" />

      <div className="about-container">
        {/* Introduction */}
        <header className="about-intro about-reveal-group">
          <p className="about-eyebrow about-reveal">about —</p>
          <h2 id="about-heading" className="about-heading about-reveal">
            Curious about how things work.
          </h2>
          <p className="about-description about-reveal">
            I&apos;m an engineer and developer interested in building software,
            exploring new technologies and solving problems. Currently focused
            on full-stack web development and expanding my technical skills.
          </p>
        </header>

        {/* Tech Stack */}
        <div className="about-block about-reveal-group">
          <div className="about-block__header about-reveal">
            <h3 className="about-block__title">Tech Stack</h3>
            <p className="about-legend" aria-label="Dashed border indicates currently learning">
              <span className="about-legend__swatch" aria-hidden="true" />
              <span>currently learning</span>
            </p>
          </div>

          <div className="tech-grid">
            {TECH_CATEGORIES.map((category) => (
              <div key={category.title} className="tech-category about-reveal">
                <h4 className="tech-category__title">{category.title}</h4>
                <ul className="tech-list">
                  {category.items.map((item) => (
                    <li
                      key={item.name}
                      className={`tech-pill${
                        item.status === 'learning' ? ' tech-pill--learning' : ''
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.status === 'learning' && (
                        <span className="visually-hidden"> (currently learning)</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Developer Principles */}
        <div className="about-block about-reveal-group">
          <div className="about-block__header about-reveal">
            <h3 className="about-block__title">Developer Principles</h3>
          </div>

          <ol className="principles-grid">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="principle-item about-reveal">
                <span className="principle-item__num" aria-hidden="true">
                  0{index + 1}
                </span>
                <div className="principle-item__body">
                  <h4 className="principle-item__title">{principle.title}</h4>
                  <p className="principle-item__desc">{principle.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

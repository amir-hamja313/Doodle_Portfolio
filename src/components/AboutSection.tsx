import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

type SkillStatus = 'established' | 'exploring';

interface TechItem {
  name: string;
  status: SkillStatus;
}

interface TechCategory {
  title: string;
  items: TechItem[];
}

interface PrincipleItem {
  title: string;
  description: string;
}

const TECH_STACK: TechCategory[] = [
  {
    title: 'Frontend',
    items: [
      { name: 'HTML5', status: 'established' },
      { name: 'CSS3', status: 'established' },
      { name: 'JavaScript', status: 'established' },
      { name: 'TypeScript', status: 'established' },
      { name: 'React', status: 'established' },
      { name: 'Tailwind CSS', status: 'established' },
      { name: 'GSAP', status: 'established' },
      { name: 'Three.js', status: 'exploring' },
    ],
  },
  {
    title: 'Backend',
    items: [
      { name: 'Node.js', status: 'established' },
      { name: 'Express.js', status: 'established' },
      { name: 'REST APIs', status: 'established' },
      { name: 'JWT Authentication', status: 'established' },
    ],
  },
  {
    title: 'Database & Storage',
    items: [
      { name: 'MongoDB', status: 'established' },
      { name: 'Mongoose', status: 'established' },
      { name: 'Firebase', status: 'established' },
      { name: 'Cloudinary', status: 'established' },
    ],
  },
  {
    title: 'DevOps & Tools',
    items: [
      { name: 'Git', status: 'established' },
      { name: 'GitHub', status: 'established' },
      { name: 'Docker', status: 'exploring' },
      { name: 'Vercel', status: 'established' },
      { name: 'Render', status: 'established' },
      { name: 'Postman', status: 'established' },
      { name: 'Linux', status: 'exploring' },
    ],
  },
];

const PRINCIPLES: PrincipleItem[] = [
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
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Vertical segmented lines: draw downward once on entry, then remain static.
        gsap.fromTo(
          '.about-line-seg',
          { scaleY: 0, opacity: 0 },
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.75,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          },
        );

        // Content blocks: subtle blur-to-sharp, fade-in, and vertical entrance, triggered once.
        const blocks = gsap.utils.toArray<HTMLElement>('.about-block');
        blocks.forEach((block) => {
          const items = block.querySelectorAll('.about-reveal');
          if (items.length === 0) return;

          gsap.fromTo(
            items,
            { opacity: 0, y: 18, filter: 'blur(6px)' },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.65,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'filter,transform',
              scrollTrigger: {
                trigger: block,
                start: 'top 84%',
                once: true,
              },
            },
          );
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <div className="about-container">
        <div className="about-lines" aria-hidden="true">
          <div className="about-line-col about-line-col--1">
            <span className="about-line-seg about-line-seg--med" />
            <span className="about-line-seg about-line-seg--tall about-line-seg--accent" />
            <span className="about-line-seg about-line-seg--short" />
          </div>
          <div className="about-line-col about-line-col--2">
            <span className="about-line-seg about-line-seg--short about-line-seg--accent" />
            <span className="about-line-seg about-line-seg--med" />
            <span className="about-line-seg about-line-seg--tall" />
          </div>
          <div className="about-line-col about-line-col--3">
            <span className="about-line-seg about-line-seg--tall" />
            <span className="about-line-seg about-line-seg--short" />
            <span className="about-line-seg about-line-seg--med about-line-seg--accent" />
          </div>
          <div className="about-line-col about-line-col--4">
            <span className="about-line-seg about-line-seg--med" />
            <span className="about-line-seg about-line-seg--tall" />
            <span className="about-line-seg about-line-seg--short" />
          </div>
        </div>

        <div className="about-content">

        {/* Introduction */}
        <div className="about-block">
          <p className="about-eyebrow about-reveal">01 — about</p>
          <div className="about-intro">
            <h2 id="about-heading" className="about-heading about-reveal">
              Curious about how things work.
            </h2>
            <p className="about-lead about-reveal">
              I&apos;m an engineer and developer interested in building software,
              exploring new technologies and solving problems. Currently focused
              on full-stack web development and expanding my technical skills.
            </p>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="about-block">
          <div className="about-section-head">
            <h3 className="about-subheading about-reveal">Tech Stack</h3>
            <p className="about-legend about-reveal">
              <span className="about-legend__item">
                <span
                  className="about-legend__swatch about-legend__swatch--established"
                  aria-hidden="true"
                />
                Used in projects
              </span>
              <span className="about-legend__item">
                <span
                  className="about-legend__swatch about-legend__swatch--exploring"
                  aria-hidden="true"
                />
                Currently learning / exploring
              </span>
            </p>
          </div>

          <div className="stack-grid">
            {TECH_STACK.map((category) => (
              <div key={category.title} className="stack-category about-reveal">
                <h4 className="stack-category__title">{category.title}</h4>
                <ul className="stack-list">
                  {category.items.map((tech) => {
                    const isExploring = tech.status === 'exploring';
                    return (
                      <li
                        key={tech.name}
                        className={`stack-item${isExploring ? ' stack-item--exploring' : ''}`}
                      >
                        <span>{tech.name}</span>
                        {isExploring && (
                          <span className="stack-item__tag">exploring</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Developer Principles */}
        <div className="about-block">
          <div className="about-section-head">
            <h3 className="about-subheading about-reveal">
              Developer Principles
            </h3>
          </div>

          <ol className="principles-grid">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="principle-item about-reveal">
                <div className="principle-item__header">
                  <span className="principle-item__index" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h4 className="principle-item__title">{principle.title}</h4>
                </div>
                <p className="principle-item__desc">{principle.description}</p>
              </li>
            ))}
          </ol>
        </div>
        </div>
      </div>
    </section>
  );
}

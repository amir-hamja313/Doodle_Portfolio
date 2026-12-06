import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CrtScreen } from './CrtScreen';
import { ExploreSearch } from './ExploreSearch';

export function WorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const heading = headingRef.current;
      if (!section || !stage || !heading) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const getStartX = () =>
          Math.max(0, (stage.clientWidth - heading.offsetWidth) / 2 - heading.offsetLeft);

        const getStartY = () =>
          Math.max(0, stage.clientHeight * 0.4 - heading.offsetTop);

        const getTargetScale = () => {
          const vw = window.innerWidth;
          if (vw <= 640) return 0.34;
          if (vw <= 1024) return 0.26;
          return 0.21;
        };

        gsap.set(heading, {
          x: getStartX,
          y: getStartY,
          scale: 1,
          color: '#F4F2EC',
        });

        gsap.set('.workflow-explore-wrap', {
          opacity: 0,
          scale: 0.96,
          y: 24,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'workflow-stage-01',
            trigger: section,
            start: 'top top',
            end: '+=135%',
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Hold oversized MY WORKFLOW so it stays large while scrolling in, then transition smoothly
        tl.to({}, { duration: 0.55 })
          .to(heading, {
            x: 0,
            y: 0,
            scale: getTargetScale,
            color: '#171717',
            duration: 0.95,
            ease: 'power2.inOut',
          })
          .to(
            '.workflow-explore-wrap',
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
            },
            '<+0.15',
          )
          .to({}, { duration: 0.2 });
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
      id="workflow"
      ref={sectionRef}
      className="workflow-section"
      aria-labelledby="workflow-heading"
    >
      <div className="workflow-track">
        <div ref={stageRef} className="workflow-stage workflow-stage--explore">
          <h2 id="workflow-heading" ref={headingRef} className="workflow-heading">
            MY WORKFLOW
          </h2>

          <div className="workflow-explore-wrap">
            <CrtScreen stageNumber="01" stageLabel="EXPLORE">
              <ExploreSearch />
            </CrtScreen>
          </div>
        </div>
      </div>
    </section>
  );
}

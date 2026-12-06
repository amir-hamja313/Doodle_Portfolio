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
          if (vw <= 640) return 0.32;
          if (vw <= 1024) return 0.25;
          return 0.2;
        };

        gsap.set(heading, {
          x: getStartX,
          y: getStartY,
          scale: 1,
          color: '#F4F2EC',
        });

        gsap.set('.workflow-explore-wrap', {
          opacity: 0,
          scaleX: 0.82,
          scaleY: 0.72,
          clipPath: 'inset(18% 16% 18% 16% round 120px / 90px)',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'workflow-stage-01',
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        });

        // Phase 1: Oversized MY WORKFLOW scales down and settles in the top-left corner
        tl.to(heading, {
          x: 0,
          y: 0,
          scale: getTargetScale,
          duration: 1,
          ease: 'power2.inOut',
        })
          // Brief pause once heading is settled before Phase 2 starts
          .to({}, { duration: 0.12 })
          // Phase 2: Barrel-distorted CRT bulge expands sequentially into full viewport
          .to('.workflow-explore-wrap', {
            opacity: 1,
            scaleX: 1.03,
            scaleY: 1.015,
            clipPath: 'inset(2.5% 2% 2.5% 2% round 54px / 42px)',
            duration: 0.65,
            ease: 'power2.out',
          })
          .to('.workflow-explore-wrap', {
            scaleX: 1,
            scaleY: 1,
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            duration: 0.45,
            ease: 'power3.out',
          })
          .to(
            heading,
            {
              color: '#171717',
              duration: 0.45,
              ease: 'none',
            },
            '<-0.35',
          );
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
            <CrtScreen
              stageNumber="01"
              stageLabel="EXPLORE"
              stageDescription="I start by asking questions and digging into how things actually work. Most projects begin right here, chasing curiosity down a rabbit hole."
            >
              <ExploreSearch />
            </CrtScreen>
          </div>
        </div>
      </div>
    </section>
  );
}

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
  const anchorRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const heading = headingRef.current;
      const anchor = anchorRef.current;
      if (!section || !stage || !heading || !anchor) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const getHeadingTarget = () => {
          const anchorRect = anchor.getBoundingClientRect();
          const headingRect = heading.getBoundingClientRect();
          const currentScale = Number(gsap.getProperty(heading, 'scaleX')) || 1;
          const naturalWidth = headingRect.width / currentScale;
          const naturalHeight = headingRect.height / currentScale;

          const targetScale =
            naturalWidth > 0 ? Math.min(0.28, anchorRect.width / naturalWidth) : 0.24;

          const startCenterX = headingRect.left + headingRect.width / 2;
          const startCenterY = headingRect.top + headingRect.height / 2;
          const currentX = Number(gsap.getProperty(heading, 'x')) || 0;
          const currentY = Number(gsap.getProperty(heading, 'y')) || 0;
          const restCenterX = startCenterX - currentX;
          const restCenterY = startCenterY - currentY;

          const targetCenterX = anchorRect.left + (naturalWidth * targetScale) / 2;
          const targetCenterY = anchorRect.top + (naturalHeight * targetScale) / 2;

          return {
            x: targetCenterX - restCenterX,
            y: targetCenterY - restCenterY,
            scale: targetScale,
          };
        };

        gsap.set('.workflow-explore-wrap', {
          opacity: 0,
          scale: 0.94,
          y: 28,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'workflow-stage-01',
            trigger: stage,
            start: 'top top',
            end: '+=115%',
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        tl.to(heading, {
          x: () => getHeadingTarget().x,
          y: () => getHeadingTarget().y,
          scale: () => getHeadingTarget().scale,
          duration: 1,
          ease: 'power2.inOut',
        }).to(
          '.workflow-explore-wrap',
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
          },
          '-=0.55',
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
          <div ref={anchorRef} className="workflow-heading-anchor" aria-hidden="true" />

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

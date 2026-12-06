import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CrtScreen } from './CrtScreen';
import { ExploreSearch } from './ExploreSearch';
import { DesignEditor } from './DesignEditor';
import { BuildEditor } from './BuildEditor';
import { LaunchEditor } from './LaunchEditor';

export function WorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      const stage = stageRef.current;
      const heading = headingRef.current;
      if (!section || !track || !stage || !heading) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
        const getStartX = () =>
          Math.max(0, (stage.clientWidth - heading.offsetWidth) / 2 - heading.offsetLeft);

        const getStartY = () =>
          Math.max(0, stage.clientHeight * 0.4 - heading.offsetTop);

        const getTargetScale = () => {
          const vw = window.innerWidth;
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
          scale: 0.9,
          clipPath: 'inset(18% 16% 18% 16% round 16px)',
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
          // Phase 2: Explore expands sequentially into the full viewport space
          .to('.workflow-explore-wrap', {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            duration: 1.0,
            ease: 'power3.out',
          })
          .to(
            heading,
            {
              color: '#171717',
              duration: 0.4,
              ease: 'none',
            },
            '<+0.15',
          )
          // Brief hold on Stage 01 Explore
          .to({}, { duration: 0.25 })
          // Horizontal progression to Stage 02 Design
          .to(track, {
            x: () => -window.innerWidth,
            duration: 1.15,
            ease: 'power2.inOut',
          })
          .to(
            heading,
            {
              color: '#F4F2EC',
              duration: 0.35,
              ease: 'none',
            },
            '<+0.35',
          )
          // Brief hold on Stage 02 Design
          .to({}, { duration: 0.35 })
          // Horizontal progression to Stage 03 Build
          .to(track, {
            x: () => -window.innerWidth * 2,
            duration: 1.15,
            ease: 'power2.inOut',
          })
          // Brief hold on Stage 03 Build
          .to({}, { duration: 0.35 })
          // Horizontal progression to Stage 04 Launch
          .to(track, {
            x: () => -window.innerWidth * 3,
            duration: 1.15,
            ease: 'power2.inOut',
          })
          // Brief hold on Stage 04 Launch
          .to({}, { duration: 0.3 });
      });

      mm.add('(max-width: 820px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.set(heading, {
          x: 0,
          y: 0,
          scale: 0.3,
          color: '#171717',
        });

        gsap.set('.workflow-explore-wrap', {
          opacity: 1,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
        });

        const mobileSlides = ['#workflow-design', '#workflow-build', '#workflow-launch'];
        gsap.set(mobileSlides, { yPercent: 100 });

        const mobileTl = gsap.timeline({
          scrollTrigger: {
            id: 'workflow-stage-mobile',
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        mobileTl
          // Hold briefly on Stage 01 Explore
          .to({}, { duration: 0.2 })
          // Slide Stage 02 Design up over Stage 01
          .to('#workflow-design', {
            yPercent: 0,
            duration: 1,
            ease: 'power2.inOut',
          })
          .to(
            heading,
            {
              color: '#F4F2EC',
              duration: 0.3,
              ease: 'none',
            },
            '<+0.35',
          )
          // Hold on Stage 02 Design
          .to({}, { duration: 0.35 })
          // Slide Stage 03 Build up over Stage 02
          .to('#workflow-build', {
            yPercent: 0,
            duration: 1,
            ease: 'power2.inOut',
          })
          // Hold on Stage 03 Build
          .to({}, { duration: 0.35 })
          // Slide Stage 04 Launch up over Stage 03
          .to('#workflow-launch', {
            yPercent: 0,
            duration: 1,
            ease: 'power2.inOut',
          })
          // Hold on Stage 04 Launch
          .to({}, { duration: 0.3 });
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
      <div className="workflow-viewport">
        <h2 id="workflow-heading" ref={headingRef} className="workflow-heading">
          MY WORKFLOW
        </h2>

        <div ref={trackRef} className="workflow-track">
          <div ref={stageRef} className="workflow-stage workflow-stage--explore">
            <div className="workflow-explore-wrap">
              <CrtScreen
                stageNumber="01"
                stageLabel="RESEARCH"
                stageDescription="I start by asking questions and digging into how things actually work. Most projects begin right here, chasing curiosity down a rabbit hole."
              >
                <ExploreSearch />
              </CrtScreen>
            </div>
          </div>

          <div
            id="workflow-design"
            className="workflow-stage workflow-stage--design"
          >
            <div className="workflow-design-wrap">
              <CrtScreen
                stageNumber="02"
                stageLabel="DESIGN"
                className="crt-screen--dark"
                stageDescription="Next, I shape the layout, hierarchy, and visual rhythm—iterating directly until the interface feels effortless."
              >
                <DesignEditor />
              </CrtScreen>
            </div>
          </div>

          <div
            id="workflow-build"
            className="workflow-stage workflow-stage--build"
          >
            <div className="workflow-build-wrap">
              <CrtScreen
                stageNumber="03"
                stageLabel="BUILD"
                className="crt-screen--dark"
                stageDescription="From design to backend—building the Node.js & Express API, JWT authentication, Mongoose models, and order logic that power the sneaker storefront."
              >
                <BuildEditor />
              </CrtScreen>
            </div>
          </div>

          <div
            id="workflow-launch"
            className="workflow-stage workflow-stage--launch"
          >
            <div className="workflow-launch-wrap">
              <CrtScreen
                stageNumber="04"
                stageLabel="LAUNCH"
                className="crt-screen--dark"
                stageDescription="From completed code to a live product—configuring production secrets, optimizing the build, locking in hosting rules, and verifying the deployed app."
              >
                <LaunchEditor />
              </CrtScreen>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

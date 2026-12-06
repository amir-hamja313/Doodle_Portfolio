import { HeroSection } from './components/HeroSection';
import { SiteHeader } from './components/SiteHeader';
import { AboutSection } from './components/AboutSection';
import { WorkflowSection } from './components/workflow/WorkflowSection';
import { useSmoothScroll } from './hooks/useSmoothScroll';

export function App() {
  useSmoothScroll();

  return (
    <div id="top" className="page-shell">
      <a href="#hero-heading" className="skip-link visually-hidden">
        Skip to content
      </a>
      <SiteHeader />
      <AboutSection
        heroSlot={
          <div className="hero-portal">
            <div className="hero-portal__content">
              <HeroSection />
            </div>
          </div>
        }
      />
      <WorkflowSection />
    </div>
  );
}

export default App;

import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';

export function App() {
  return (
    <div id="top" className="page-shell">
      <a href="#hero-heading" className="skip-link visually-hidden">
        Skip to content
      </a>
      <div className="hero-stage">
        <SiteHeader />
        <HeroSection />
      </div>
      <AboutSection />
    </div>
  );
}

export default App;

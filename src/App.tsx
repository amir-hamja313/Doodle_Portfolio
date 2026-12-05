import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';

export function App() {
  return (
    <div id="top" className="page-shell">
      <a href="#hero-heading" className="skip-link visually-hidden">
        Skip to content
      </a>
      <SiteHeader />
      <HeroSection />
    </div>
  );
}

export default App;

import { useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { PresentationShell } from './components/layout/PresentationShell';
import { SplashScreen } from './components/SplashScreen';
import { Contact } from './pages/Contact';
import { Experience } from './pages/Experience';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { ProjectCaseStudy } from './pages/ProjectCaseStudy';
import { Projects } from './pages/Projects';

const defaultCanvasBackground = '#f5f5f5';

export default function App() {
  const { pathname } = useLocation();
  const skipSplash = pathname === '/present';
  const [isLoading, setIsLoading] = useState(() => !skipSplash);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [canvasBackground, setCanvasBackground] = useState(defaultCanvasBackground);
  const completeLoading = useCallback(() => setIsLoading(false), []);
  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light');
  }, []);

  const showSplash = isLoading && !skipSplash;

  return (
    <div
      className="portfolio-app"
      data-editor-theme={theme}
      style={{ '--workspace-canvas-background': canvasBackground } as CSSProperties}
      aria-busy={showSplash}
    >
      <div aria-hidden={showSplash} inert={showSplash}>
        <Routes>
          <Route
            path="present"
            element={
              <PresentationShell>
                <Home presenting />
              </PresentationShell>
            }
          />
          <Route
            element={
              <AppShell
                theme={theme}
                onToggleTheme={toggleTheme}
                canvasBackground={canvasBackground}
                onCanvasBackgroundChange={setCanvasBackground}
              />
            }
          >
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:slug" element={<ProjectCaseStudy />} />
            <Route path="experience" element={<Experience />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </div>
      {showSplash && <SplashScreen onComplete={completeLoading} />}
    </div>
  );
}

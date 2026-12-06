import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { Contact } from './pages/Contact';
import { Experience } from './pages/Experience';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { ProjectCaseStudy } from './pages/ProjectCaseStudy';
import { Projects } from './pages/Projects';

const themeStorageKey = 'portfolio-workspace-theme';
const canvasBackgroundStorageKey = 'portfolio-canvas-background';
const defaultCanvasBackground = '#f5f5f5';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (
    window.localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light'
  ));
  const [canvasBackground, setCanvasBackground] = useState(() => {
    const storedColor = window.localStorage.getItem(canvasBackgroundStorageKey);
    return storedColor && /^#[\da-f]{6}$/i.test(storedColor) ? storedColor : defaultCanvasBackground;
  });
  const completeLoading = useCallback(() => setIsLoading(false), []);
  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    window.localStorage.setItem(themeStorageKey, theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(canvasBackgroundStorageKey, canvasBackground);
  }, [canvasBackground]);

  return (
    <div
      className="portfolio-app"
      data-editor-theme={theme}
      style={{ '--workspace-canvas-background': canvasBackground } as CSSProperties}
      aria-busy={isLoading}
    >
      <div aria-hidden={isLoading} inert={isLoading}>
        <Routes>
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
      {isLoading && <SplashScreen onComplete={completeLoading} />}
    </div>
  );
}

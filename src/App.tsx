import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { StagePlaceholder } from './pages/StagePlaceholder';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<StagePlaceholder title="Projects" />} />
        <Route path="experience" element={<StagePlaceholder title="Experience" />} />
        <Route path="contact" element={<StagePlaceholder title="Contact" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

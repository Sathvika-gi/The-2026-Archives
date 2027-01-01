import { useState, useEffect } from 'react';
import { ArchiveProvider } from './context/ArchiveContext';
import Navbar from './components/Navbar';
import ArchiveSection from './components/ArchiveSection';
import MemoryBookSection from './components/MemoryBookSection';
import FilmSection from './components/FilmSection';
import LetterSection from './components/LetterSection';
import AdminDashboard from './components/AdminDashboard';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin_newyear' || window.location.hash === '#/admin_newyear';
}

export function App() {
  const [openBookSignal, setOpenBookSignal] = useState(0);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminPath());

  useEffect(() => {
    const onPopState = () => setIsAdmin(isAdminPath());
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const handleGoToSite = () => {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenMemoryBookFromHero = () => {
    setOpenBookSignal((prev) => prev + 1);
    const bookSection = document.getElementById('memory-book');
    if (bookSection) {
      bookSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ArchiveProvider>
      {isAdmin ? (
        <AdminDashboard onGoToSite={handleGoToSite} />
      ) : (
        <div className="relative min-h-screen bg-[#F7F2E9] text-[#3A2C24]">
          {/* Subtle paper grain overlay */}
          <div aria-hidden="true" className="paper-grain-overlay" />

          {/* Always-visible 4-link navigation */}
          <Navbar />

          <main>
            <ArchiveSection onOpenMemoryBook={handleOpenMemoryBookFromHero} />
            <MemoryBookSection externalOpenSignal={openBookSignal} />
            <FilmSection />
            <LetterSection />
          </main>
        </div>
      )}
    </ArchiveProvider>
  );
}

export default App;

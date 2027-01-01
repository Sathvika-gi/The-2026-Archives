import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export interface NavItem {
  id: 'archive' | 'memory-book' | 'the-film' | 'the-letter';
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'archive', label: 'Archive' },
  { id: 'memory-book', label: 'Memory Book' },
  { id: 'the-film', label: 'The Film' },
  { id: 'the-letter', label: 'The Letter' },
];

interface NavbarProps {
  onNavigate?: (id: NavItem['id']) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [activeId, setActiveId] = useState<NavItem['id']>('archive');
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the intersecting section with highest visibility
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id as NavItem['id']);
        }
      },
      {
        rootMargin: '-28% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: NavItem['id']) => {
    e.preventDefault();
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onNavigate?.(id);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-auto">
      <div className="bg-[#F7F2E9]/88 backdrop-blur-md border-b border-[#3A2C24]/10">
        <nav
          aria-label="Primary sections"
          className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-center sm:justify-between gap-4"
        >
          <span className="hidden sm:inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#6E5A4F] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C88D8D]" aria-hidden="true" />
            Sathvika · 2026
          </span>

          <ul className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <React.Fragment key={item.id}>
                  <li>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleClick(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969] ${
                        isActive
                          ? 'bg-[#3A2C24] text-[#FCF9F2]'
                          : 'text-[#5C493E] hover:text-[#3A2C24] hover:bg-[#3A2C24]/6'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                  {idx < NAV_ITEMS.length - 1 && (
                    <li aria-hidden="true" className="text-[#C88D8D] text-xs select-none hidden xs:inline">
                      ·
                    </li>
                  )}
                </React.Fragment>
              );
            })}
          </ul>
        </nav>
        {/* Delicate reading progress thread */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: 'left center' }}
          className="h-[1.5px] w-full bg-gradient-to-r from-[#C88D8D]/40 via-[#A66969] to-[#C88D8D]"
        />
      </div>
    </header>
  );
};

export default Navbar;

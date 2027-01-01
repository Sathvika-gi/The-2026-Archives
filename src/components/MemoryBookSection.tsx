import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ArrowLeft,
} from 'lucide-react';
import { type MonthChapter } from '../data/archiveContent';
import { useArchive } from '../context/ArchiveContext';
import ScrapbookPhoto from './ScrapbookPhoto';
import HangingPhotoThread from './HangingPhotoThread';

interface MemoryBookSectionProps {
  externalOpenSignal: number;
}

interface FlipState {
  id: number;
  direction: 'forward' | 'backward';
  fromMonth: MonthChapter;
  toMonth: MonthChapter;
}

export const MemoryBookSection: React.FC<MemoryBookSectionProps> = ({
  externalOpenSignal,
}) => {
  const { months, sectionTexts } = useArchive();
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipState, setFlipState] = useState<FlipState | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [chapterModalMonthId, setChapterModalMonthId] = useState<string | null>(
    null
  );
  const chapterModalMonth =
    months.find((m) => m.id === chapterModalMonthId) ?? null;

  // Open to January when triggered from Archive CTA
  useEffect(() => {
    if (externalOpenSignal > 0) {
      setIsOpen(true);
      setActiveIndex(0);
    }
  }, [externalOpenSignal]);

  // Close chapter modal on Escape
  useEffect(() => {
    if (!chapterModalMonthId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setChapterModalMonthId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chapterModalMonthId]);

  // Keyboard Left/Right arrow navigation when book is open
  useEffect(() => {
    if (!isOpen || chapterModalMonthId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => Math.min(months.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, chapterModalMonthId, months.length]);

  const currentMonth = months[activeIndex] ?? months[0];

  const turnToMonth = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= months.length) return;
      if (targetIndex === activeIndex) return;

      const direction: 'forward' | 'backward' =
        targetIndex > activeIndex ? 'forward' : 'backward';
      const fromMonth = months[activeIndex];
      const toMonth = months[targetIndex];

      setActiveIndex(targetIndex);

      if (!prefersReducedMotion) {
        const flipId = Date.now();
        setFlipState({ id: flipId, direction, fromMonth, toMonth });
        window.setTimeout(() => {
          setFlipState((prev) => (prev?.id === flipId ? null : prev));
        }, 720);
      }
    },
    [activeIndex, months, prefersReducedMotion]
  );

  const handleOpenBook = () => {
    setActiveIndex(0);
    setIsOpen(true);
  };

  return (
    <section
      id="memory-book"
      aria-labelledby="memory-book-heading"
      className="relative pt-10 sm:pt-14 pb-12 sm:pb-16 px-4 sm:px-8 bg-[#F7F2E9] overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-12 sm:mb-16">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#A66969] font-semibold mb-2">
            {sectionTexts.bookKicker}
          </p>
          <h2
            id="memory-book-heading"
            className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-[#3A2C24] tracking-tight"
          >
            {sectionTexts.bookHeading}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E5A4F]">
            {isOpen ? sectionTexts.bookOpenHint : sectionTexts.bookClosedHint}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!isOpen ? (
            /* ==================== CLOSED 3D PERSPECTIVE BOOK ==================== */
            <motion.div
              key="closed-book"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center py-4"
            >
              {/* Floating wrapper */}
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: [0, -9, 0],
                      }
                }
                transition={{
                  duration: 4.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative perspective-1600"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {/* 3D Book Assembly */}
                <motion.div
                  onClick={handleOpenBook}
                  role="button"
                  tabIndex={0}
                  aria-label="Open the memory book: Twelve Months, One Me"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenBook();
                    }
                  }}
                  animate={
                    prefersReducedMotion
                      ? { rotateY: -14, rotateX: 3 }
                      : isHovered
                      ? { rotateY: -28, rotateX: 7, scale: 1.02 }
                      : { rotateY: -16, rotateX: 4, scale: 1 }
                  }
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="relative w-[240px] sm:w-[310px] h-[330px] sm:h-[420px] preserve-3d cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#A66969] rounded-r-xl"
                >
                  {/* Back Cover (Z = -18px) */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-r-xl rounded-l-[2px] bg-[#3E2E26] border border-[#2B1F18] shadow-2xl"
                    style={{ transform: 'translateZ(-18px)' }}
                  />

                  {/* Stacked Paper Edges — Right Side (sealed at X = width - 2px, Z = -16..+16) */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[4px] bottom-[4px] right-[-14px] w-[32px] bg-[#F5EFE2]"
                    style={{
                      transform: 'rotateY(90deg)',
                      backgroundImage:
                        'repeating-linear-gradient(to right, #EAE0CE 0px, #EAE0CE 2px, #FCF9F2 2px, #FCF9F2 4px)',
                      boxShadow: 'inset 0 0 8px rgba(58,44,36,0.16)',
                    }}
                  />

                  {/* Stacked Paper Edges — Bottom (sealed at Y = height - 2px, Z = -16..+16) */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[4px] right-[4px] bottom-[-14px] h-[32px] bg-[#EFE6D5]"
                    style={{
                      transform: 'rotateX(-90deg)',
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, #E4D9C4 0px, #E4D9C4 2px, #FAF5EB 2px, #FAF5EB 4px)',
                    }}
                  />

                  {/* Stacked Paper Edges — Top (sealed at Y = 2px, Z = -16..+16) */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[4px] right-[4px] top-[-14px] h-[32px] bg-[#F7F1E5]"
                    style={{
                      transform: 'rotateX(90deg)',
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, #EAE0CE 0px, #EAE0CE 2px, #FCF9F2 2px, #FCF9F2 4px)',
                    }}
                  />

                  {/* Spine — Left Edge (sealed at X = 0, Z = -18..+18) */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[-18px] w-[36px] bg-gradient-to-r from-[#3A2B22] via-[#543F34] to-[#46332A] flex flex-col items-center justify-between py-6 border-y border-[#2B1F18]"
                    style={{
                      transform: 'rotateY(-90deg)',
                    }}
                  >
                    <span className="w-full h-[2px] bg-[#C88D8D]/45" />
                    <span className="text-[10px] tracking-[0.3em] uppercase text-[#EED9D6] [writing-mode:vertical-rl] rotate-180 font-medium">
                      2026 · SATHVIKA
                    </span>
                    <span className="w-full h-[2px] bg-[#C88D8D]/45" />
                  </div>

                  {/* Front Cover (Z = +18px) */}
                  <div
                    className="absolute inset-0 rounded-r-xl rounded-l-[2px] bg-gradient-to-br from-[#5E493E] via-[#513D33] to-[#423128] text-[#FCF9F2] p-6 sm:p-8 flex flex-col justify-between shadow-[inset_10px_0_22px_rgba(0,0,0,0.22),0_18px_40px_rgba(58,44,36,0.28)] border border-[#3A2C24]/40 backface-hidden"
                    style={{ transform: 'translateZ(18px)' }}
                  >
                    {/* Subtle cloth texture & inset foil frame */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-3.5 rounded-r-lg border border-[#E7C2BF]/30 pointer-events-none"
                    />
                    {/* Spine crease */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 left-4 w-px bg-[#2A1D17]/35 shadow-[1px_0_0_rgba(255,255,255,0.08)]"
                    />

                    <div className="relative z-10 pl-3 flex items-center justify-between text-[10px] uppercase tracking-[0.26em] text-[#E7C2BF]">
                      <span>Vol. I</span>
                      <span>Archive</span>
                    </div>

                    <div className="relative z-10 pl-3 my-auto">
                      <div className="w-10 h-px bg-[#C88D8D] mb-4" />
                      <h3 className="font-serif-editorial text-3xl sm:text-[2.1rem] leading-[1.12] tracking-tight text-[#FCF9F2]">
                        Twelve Months,
                        <br />
                        <span className="italic text-[#EED5D3]">One Me</span>
                      </h3>
                      <p className="mt-4 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#E4D7CB]">
                        January–December 2026
                      </p>
                    </div>

                    <div className="relative z-10 pl-3 flex items-center justify-between text-[11px] text-[#D8C9BC]">
                      <span className="font-handwritten text-base text-[#EED5D3]">
                        Sathvika&rsquo;s Keepsake
                      </span>
                      <span className="w-2 h-2 rounded-full bg-[#C88D8D]" />
                    </div>
                  </div>
                </motion.div>

                {/* Soft shadow underneath the floating book */}
                <motion.div
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scale: [1, 0.92, 1],
                          opacity: [0.32, 0.2, 0.32],
                        }
                  }
                  transition={{
                    duration: 4.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="mx-auto mt-7 w-56 sm:w-64 h-6 rounded-full bg-[#3A2C24]/30 blur-lg"
                />
              </motion.div>

              {/* Visible Open the book button (works with mouse, touch, keyboard) */}
              <button
                type="button"
                onClick={handleOpenBook}
                className="mt-6 inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-sm font-medium tracking-wide shadow-[0_10px_24px_-8px_rgba(58,44,36,0.45)] hover:bg-[#523F35] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
              >
                <BookOpen className="w-4 h-4 text-[#E7C2BF]" aria-hidden="true" />
                <span>Open the book</span>
              </button>
            </motion.div>
          ) : (
            /* ==================== OPEN BOOK SPREAD ==================== */
            <motion.div
              key="open-book"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-5xl mx-auto"
            >
              {/* 12 Month Tabs */}
              <div
                role="tablist"
                aria-label="Months of 2026"
                className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-3 mb-5 no-scrollbar"
              >
                {months.map((m, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={m.id}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => turnToMonth(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969] ${
                        selected
                          ? 'bg-[#3A2C24] text-[#FCF9F2] shadow-xs'
                          : 'bg-[#FCF9F2]/75 text-[#6E5A4F] hover:bg-[#FCF9F2] hover:text-[#3A2C24] border border-[#3A2C24]/10'
                      }`}
                    >
                      {m.shortName}
                    </button>
                  );
                })}
              </div>

              {/* Book Spread Frame — Side-by-side 2-page book on mobile first with touch swipe */}
              <div
                className="relative perspective-1600 touch-pan-y"
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) {
                    touchStartRef.current = { x: t.clientX, y: t.clientY };
                  }
                }}
                onTouchEnd={(e) => {
                  const start = touchStartRef.current;
                  touchStartRef.current = null;
                  const t = e.changedTouches[0];
                  if (!start || !t) return;
                  const dx = t.clientX - start.x;
                  const dy = t.clientY - start.y;
                  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
                    if (dx < 0) {
                      turnToMonth(activeIndex + 1);
                    } else {
                      turnToMonth(activeIndex - 1);
                    }
                  }
                }}
              >
                <div className="relative rounded-xl sm:rounded-2xl bg-[#543F34] p-1.5 sm:p-4 shadow-[0_28px_60px_-18px_rgba(58,44,36,0.42)] border border-[#3A2C24]/30">
                  <div className="relative grid grid-cols-2 rounded-lg sm:rounded-xl overflow-hidden bg-[#FCF9F2] shadow-inner preserve-3d">
                    {/* Center Spine Gutter Shadow (Visible on Mobile & Desktop) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 sm:w-10 z-20 bg-gradient-to-r from-transparent via-[#3A2C24]/16 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px z-20 bg-[#3A2C24]/20"
                    />

                    {/* LEFT PAGE: Month Name, Subtitle, Recap, Open Chapter */}
                    <div className="relative p-3 sm:p-8 md:p-11 flex flex-col justify-between min-h-[290px] sm:min-h-[420px] md:min-h-[470px] bg-gradient-to-br from-[#FCF9F2] to-[#F5EFE2] border-r border-[#3A2C24]/10">
                      <div>
                        <div className="flex items-center justify-between text-[9px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#A66969] font-semibold mb-2 sm:mb-4">
                          <span>{String(currentMonth.index + 1).padStart(2, '0')} / 12</span>
                          <span>2026</span>
                        </div>

                        <h3 className="font-serif-editorial text-xl sm:text-4xl text-[#3A2C24] tracking-tight leading-tight">
                          {currentMonth.name}
                        </h3>
                        <p className="mt-1 font-serif-editorial italic text-xs sm:text-lg text-[#6E5A4F] leading-snug">
                          {currentMonth.subtitle}
                        </p>

                        <div className="w-8 sm:w-12 h-px bg-[#C88D8D]/70 my-2.5 sm:my-5" />

                        <p className="text-[11px] sm:text-[15px] leading-relaxed text-[#4F3F36] line-clamp-5 sm:line-clamp-none">
                          {currentMonth.recap}
                        </p>
                      </div>

                      <div className="mt-4 sm:mt-8 pt-2.5 sm:pt-4 border-t border-[#3A2C24]/10 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setChapterModalMonthId(currentMonth.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#C88D8D]/20 hover:bg-[#C88D8D]/35 text-[#3A2C24] text-[10px] sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
                        >
                          <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A66969]" aria-hidden="true" />
                          <span>Open chapter</span>
                        </button>

                        <span className="font-handwritten text-sm sm:text-lg text-[#6E5A4F]">
                          p. {currentMonth.index * 2 + 1}
                        </span>
                      </div>
                    </div>

                    {/* RIGHT PAGE: Two Replaceable Polaroid Photo Slots */}
                    <div className="relative p-2.5 sm:p-7 md:p-10 flex flex-col justify-between min-h-[290px] sm:min-h-[420px] md:min-h-[470px] bg-gradient-to-bl from-[#FCF9F2] to-[#F4EDE0]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-5 my-auto items-center">
                        <div className="transform -rotate-1 sm:-rotate-2 transition-transform duration-300 hover:rotate-0">
                          <ScrapbookPhoto
                            src={currentMonth.photos[0].src}
                            alt={currentMonth.photos[0].alt}
                            caption={currentMonth.photos[0].caption}
                            dateLabel={currentMonth.photos[0].dateLabel}
                            crop="landscape"
                            placeholderTone={currentMonth.photos[0].placeholderTone}
                            placeholderNote={currentMonth.photos[0].placeholderNote}
                            showTape
                            carriedBadge={Boolean(currentMonth.photos[0].carriedFromArchive)}
                            compact
                          />
                        </div>

                        <div className="transform rotate-1 sm:rotate-2 sm:translate-y-3 transition-transform duration-300 hover:rotate-0">
                          <ScrapbookPhoto
                            src={currentMonth.photos[1].src}
                            alt={currentMonth.photos[1].alt}
                            caption={currentMonth.photos[1].caption}
                            dateLabel={currentMonth.photos[1].dateLabel}
                            crop="landscape"
                            placeholderTone={currentMonth.photos[1].placeholderTone}
                            placeholderNote={currentMonth.photos[1].placeholderNote}
                            showTape
                            compact
                          />
                        </div>
                      </div>

                      <div className="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-[#3A2C24]/10 flex items-center justify-end text-[10px] sm:text-xs text-[#6E5A4F]">
                        <span className="font-handwritten text-sm sm:text-lg">
                          p. {currentMonth.index * 2 + 2}
                        </span>
                      </div>
                    </div>

                    {/* ==================== SINGLE-SHEET 3D PAGE FLIP OVERLAY (Mobile & Desktop) ==================== */}
                    <AnimatePresence>
                      {flipState && !prefersReducedMotion && (
                        <motion.div
                          key={flipState.id}
                          aria-hidden="true"
                          initial={{
                            rotateY: flipState.direction === 'forward' ? 0 : -180,
                          }}
                          animate={{
                            rotateY: flipState.direction === 'forward' ? -180 : 0,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: 0.68,
                            ease: [0.45, 0.05, 0.55, 0.95],
                          }}
                          style={{
                            transformOrigin: 'left center',
                          }}
                          className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 z-30 preserve-3d"
                        >
                          {/* Front Face of Turning Sheet (visible on right side) */}
                          <div className="absolute inset-0 bg-[#FAF5EB] p-3 sm:p-8 flex flex-col justify-between border-l border-[#3A2C24]/15 shadow-[inset_12px_0_24px_rgba(58,44,36,0.12)] backface-hidden">
                            <span className="text-[9px] sm:text-[11px] uppercase tracking-[0.2em] text-[#A66969]">
                              {flipState.direction === 'forward'
                                ? flipState.fromMonth.name
                                : flipState.toMonth.name}
                            </span>
                            <div className="my-auto text-center font-serif-editorial italic text-sm sm:text-xl text-[#6E5A4F]/70">
                              Turning…
                            </div>
                            <div className="h-px bg-[#3A2C24]/10" />
                          </div>

                          {/* Back Face of Turning Sheet (visible as it lands on left side) */}
                          <div
                            className="absolute inset-0 bg-[#FAF5EB] p-3 sm:p-8 flex flex-col justify-between border-r border-[#3A2C24]/15 shadow-[inset_-12px_0_24px_rgba(58,44,36,0.12)] backface-hidden"
                            style={{ transform: 'rotateY(180deg)' }}
                          >
                            <span className="text-[9px] sm:text-[11px] uppercase tracking-[0.2em] text-[#A66969]">
                              {flipState.direction === 'forward'
                                ? flipState.toMonth.name
                                : flipState.fromMonth.name}
                            </span>
                            <div className="my-auto text-center font-serif-editorial text-lg sm:text-2xl text-[#3A2C24]/75">
                              {flipState.toMonth.name}
                            </div>
                            <div className="h-px bg-[#3A2C24]/10" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Previous / Next & Close Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => turnToMonth(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#3A2C24]/20 bg-[#FCF9F2] text-[#3A2C24] text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFE7D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-xs uppercase tracking-[0.2em] text-[#6E5A4F] hover:text-[#3A2C24] underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
                >
                  Close book
                </button>

                <button
                  type="button"
                  onClick={() => turnToMonth(activeIndex + 1)}
                  disabled={activeIndex === months.length - 1}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#3A2C24]/20 bg-[#FCF9F2] text-[#3A2C24] text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFE7D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== FULL-SCREEN CHAPTER RECAP MODAL ==================== */}
      <AnimatePresence>
        {chapterModalMonth && (
          <motion.div
            key={chapterModalMonth.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chapter-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#F7F2E9]/98 backdrop-blur-md overflow-y-auto editorial-scroll"
          >
            <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#3A2C24]/12">
                <button
                  type="button"
                  onClick={() => setChapterModalMonthId(null)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-sm font-medium hover:bg-[#523F35] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to the book</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChapterModalMonthId(null)}
                  aria-label="Close chapter"
                  className="p-2 rounded-full border border-[#3A2C24]/15 text-[#3A2C24] hover:bg-[#3A2C24]/8 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 sm:mt-10">
                <p className="text-xs uppercase tracking-[0.24em] text-[#A66969] font-semibold">
                  {chapterModalMonth.name} 2026 · Full Chapter
                </p>
                <h3
                  id="chapter-modal-title"
                  className="mt-2 font-serif-editorial text-3xl sm:text-5xl text-[#3A2C24] tracking-tight"
                >
                  {chapterModalMonth.chapterTitle}
                </h3>
                <p className="mt-2 font-serif-editorial italic text-lg sm:text-xl text-[#6E5A4F]">
                  {chapterModalMonth.subtitle}
                </p>

                <div className="mt-8 space-y-5 text-base sm:text-lg leading-relaxed text-[#4A3B32]">
                  {chapterModalMonth.chapterStory.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                {/* Interactive Hanging Photo Thread (natural image aspect ratio) */}
                <div className="mt-10">
                  <HangingPhotoThread
                    photos={[
                      ...chapterModalMonth.photos,
                      ...chapterModalMonth.chapterGallery,
                    ]}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default MemoryBookSection;

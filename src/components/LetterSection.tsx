import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Mail, MailOpen, RotateCcw } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import ScrollReveal from './ScrollReveal';

export const LetterSection: React.FC = () => {
  const { letter, sectionTexts } = useArchive();
  const prefersReducedMotion = useReducedMotion();
  const [isOpened, setIsOpened] = useState(false);

  return (
    <section
      id="the-letter"
      aria-labelledby="letter-heading"
      className="relative pt-10 sm:pt-14 pb-20 sm:pb-24 px-4 sm:px-8 bg-[#F7F2E9] overflow-x-clip"
    >
      {/* Subtle warm radial glow behind the envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#EAA644]/8 blur-3xl"
      />
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-12 sm:mb-16">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#A66969] font-semibold mb-2">
            {sectionTexts.letterKicker}
          </p>
          <h2
            id="letter-heading"
            className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-[#3A2C24] tracking-tight"
          >
            {sectionTexts.letterHeading}
          </h2>
        </div>

        {/* ==================== ENVELOPE & UNFOLDING LETTER STAGE ==================== */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.84, y: 42 }
          }
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 150, damping: 18 }}
          className="relative w-full max-w-xl flex flex-col items-center"
        >
          {/* Decorative burst lines inspired by the attached envelope illustration */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 90"
            className="w-64 sm:w-80 h-16 sm:h-20 -mb-5 pointer-events-none select-none"
          >
            <motion.g
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, duration: 0.5 }}
              strokeLinecap="round"
              strokeWidth="3.5"
            >
              <line x1="56" y1="68" x2="36" y2="54" stroke="#A8A198" />
              <line x1="78" y1="48" x2="64" y2="30" stroke="#A8A198" />
              <line x1="108" y1="38" x2="102" y2="24" stroke="#EAA644" />
              <line x1="195" y1="28" x2="195" y2="12" stroke="#A8A198" />
              <line x1="242" y1="36" x2="250" y2="20" stroke="#EAA644" />
              <line x1="274" y1="52" x2="294" y2="38" stroke="#A8A198" />
              <line x1="288" y1="74" x2="308" y2="68" stroke="#EAA644" />
            </motion.g>
          </svg>

          {/* Unfolded Readable Letter (emerges above and stays anchored with envelope beneath) */}
          <AnimatePresence>
            {isOpened && (
              <motion.article
                key="unfolded-letter"
                aria-label="Letter from December me to January me"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 120, scaleY: 0.45 }
                }
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 110, scaleY: 0.45 }
                }
                transition={{
                  duration: 0.72,
                  delay: prefersReducedMotion ? 0 : 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: 'bottom center' }}
                className="relative z-20 w-full sm:w-[88%] -mb-12 sm:-mb-20 rounded-t-xl rounded-b-md bg-[#FCF9F2] border border-[#3A2C24]/12 shadow-[0_20px_50px_-14px_rgba(58,44,36,0.28)] p-5 sm:p-10"
              >
                {/* Subtle ruled stationery lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-16 bottom-12 opacity-30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(110,90,79,0.22) 31px, rgba(110,90,79,0.22) 32px)',
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#A66969] font-semibold mb-4">
                    <span>{letter.addressedTo}</span>
                    <span>{letter.dateLabel}</span>
                  </div>

                  <h3 className="font-serif-editorial italic text-xl sm:text-2xl text-[#3A2C24] mb-5">
                    {letter.salutation}
                  </h3>

                  <div className="space-y-4 text-sm sm:text-[15.5px] leading-[1.85] text-[#493A31]">
                    {letter.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#3A2C24]/10 flex items-end justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#6E5A4F]">
                        With love,
                      </p>
                      <p className="font-handwritten text-2xl sm:text-3xl text-[#3A2C24] mt-0.5">
                        {letter.signOff}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#C88D8D]/25 border border-[#C88D8D]/50 flex items-center justify-center text-xs font-serif-editorial italic text-[#875050]">
                      S
                    </span>
                  </div>
                </div>
              </motion.article>
            )}
          </AnimatePresence>

          {/* ==================== ENVELOPE (ALWAYS VISIBLE BENEATH) ==================== */}
          <div className="relative z-10 w-[280px] sm:w-[370px] perspective-1600">
            <motion.div
              animate={{
                rotate: isOpened ? 0 : -4,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-[186px] sm:h-[236px] select-none"
            >
              {/* Envelope Back Interior */}
              <div className="absolute inset-0 rounded-xl bg-[#DE8D25] shadow-[0_22px_45px_-14px_rgba(58,44,36,0.34)] border border-[#B96E13]/30" />

              {/* Folded Letter Peek inside Pocket (visible when sealed / opening) */}
              <motion.div
                aria-hidden="true"
                animate={
                  isOpened
                    ? { y: -48, opacity: 0 }
                    : { y: -8, opacity: 1 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-5 right-5 top-4 h-32 rounded-t-md bg-[#FAF6EC] border border-[#3A2C24]/10 shadow-xs px-5 py-4"
              >
                <div className="space-y-2.5 opacity-40">
                  <div className="h-1.5 w-3/4 bg-[#6E5A4F]/40 rounded-full" />
                  <div className="h-1.5 w-full bg-[#6E5A4F]/30 rounded-full" />
                  <div className="h-1.5 w-5/6 bg-[#6E5A4F]/30 rounded-full" />
                  <div className="h-1.5 w-2/3 bg-[#6E5A4F]/30 rounded-full" />
                </div>
              </motion.div>

              {/* Left & Right Angled Pocket Flaps */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none z-10"
              >
                <div
                  className="absolute inset-0 bg-[#F5B041]"
                  style={{ clipPath: 'polygon(0 0, 52% 56%, 0 100%)' }}
                />
                <div
                  className="absolute inset-0 bg-[#EFA132]"
                  style={{ clipPath: 'polygon(100% 0, 48% 56%, 100% 100%)' }}
                />
                {/* Bottom Pocket Triangle */}
                <div
                  className="absolute inset-0 bg-[#F9BC56] shadow-inner"
                  style={{ clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)' }}
                />
              </div>

              {/* Addressed label on the front pocket */}
              <div className="absolute inset-x-0 bottom-5 z-20 flex flex-col items-center pointer-events-none">
                <span className="px-3.5 py-1 rounded-full bg-[#FCF9F2]/92 border border-[#3A2C24]/12 shadow-xs font-handwritten text-xl sm:text-2xl text-[#3A2C24]">
                  {letter.addressedTo}
                </span>
              </div>

              {/* Top Triangular Flap (lifts open on "Open letter") */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  rotateX: isOpened ? 175 : 0,
                  zIndex: isOpened ? 5 : 25,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformOrigin: 'top center',
                  clipPath: 'polygon(0 0, 100% 0, 50% 58%)',
                }}
                className="absolute inset-0 rounded-t-xl bg-gradient-to-b from-[#F8B64C] to-[#EA992B] border-t border-[#C87D1B]/30 shadow-md"
              />
            </motion.div>
          </div>

          {/* Open / Fold Letter Control */}
          <div className="mt-8 flex items-center justify-center">
            {!isOpened ? (
              <button
                type="button"
                onClick={() => setIsOpened(true)}
                className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-sm font-medium tracking-wide shadow-[0_10px_24px_-8px_rgba(58,44,36,0.45)] hover:bg-[#523F35] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
              >
                <MailOpen className="w-4 h-4 text-[#E7C2BF]" aria-hidden="true" />
                <span>Open letter</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsOpened(false)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#3A2C24]/20 bg-[#FCF9F2] text-[#3A2C24] text-xs sm:text-sm font-medium hover:bg-[#EFE7D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fold letter</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Final Sign-off with React Bits ScrollReveal */}
        <div className="mt-20 sm:mt-24 text-center">
          <div className="inline-flex items-center gap-2 text-[#A66969] mb-3">
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] uppercase tracking-[0.24em] font-semibold">
              End of Archive
            </span>
          </div>

          <ScrollReveal
            baseOpacity={0.35}
            enableBlur={true}
            blurStrength={2}
            baseRotation={1}
            rotationEnd="top 88%"
            wordAnimationEnd="top 88%"
            textClassName="font-serif-editorial italic text-3xl sm:text-4xl md:text-5xl text-[#3A2C24]"
          >
            {letter.closingLine}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default LetterSection;

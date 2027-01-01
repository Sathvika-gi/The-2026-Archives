import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useVelocity,
  useSpring,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { BookOpen, ArrowDown } from 'lucide-react';
import { type ArchivePhotoSlot } from '../data/archiveContent';
import { useArchive } from '../context/ArchiveContext';
import ScrapbookPhoto from './ScrapbookPhoto';
import ScrollReveal from './ScrollReveal';

interface CutoutChar {
  char: string;
  src: string;
  rotate: number;
  yOffset: number;
}

const YEAR_CUTOUTS: CutoutChar[] = [
  { char: '2', src: '/media/cutouts/2.png', rotate: -3.5, yOffset: 2 },
  { char: '0', src: '/media/cutouts/0.png', rotate: 2.2, yOffset: -3 },
  { char: '2', src: '/media/cutouts/2.png', rotate: -1.8, yOffset: 1 },
  { char: '6', src: '/media/cutouts/6.png', rotate: 3.1, yOffset: -2 },
];

const ARCHIVE_CUTOUTS: CutoutChar[] = [
  { char: 'A', src: '/media/cutouts/A.png', rotate: -2.4, yOffset: 2 },
  { char: 'R', src: '/media/cutouts/R.png', rotate: 2.8, yOffset: -2 },
  { char: 'C', src: '/media/cutouts/C.png', rotate: -1.5, yOffset: 3 },
  { char: 'H', src: '/media/cutouts/H.png', rotate: 1.9, yOffset: -1 },
  { char: 'I', src: '/media/cutouts/I.png', rotate: -3.0, yOffset: 2 },
  { char: 'V', src: '/media/cutouts/V.png', rotate: 2.4, yOffset: -2 },
  { char: 'E', src: '/media/cutouts/E.png', rotate: -2.0, yOffset: 1 },
];

interface PhotoPlacement {
  /** Initial entry offset from outer edges */
  entryX: number;
  entryY: number;
  entryRotate: number;
  /** Gathered resting position around the center title (percent of container) */
  restTop: string;
  restLeft: string;
  restRotate: number;
  /** Outward scatter delta on scroll (px) */
  scatterX: number;
  scatterY: number;
  scatterRotate: number;
  zIndex: number;
  widthClass: string;
  hideOnSmall?: boolean;
}

const PHOTO_PLACEMENTS: PhotoPlacement[] = [
  // 1. Top-left (Carried to January) — safely below fixed 56px navbar
  {
    entryX: -260,
    entryY: -180,
    entryRotate: -24,
    restTop: '11%',
    restLeft: '3%',
    restRotate: -7,
    scatterX: -220,
    scatterY: -140,
    scatterRotate: -22,
    zIndex: 14,
    widthClass: 'w-[76px] sm:w-40 md:w-44',
  },
  // 2. Top-center-left
  {
    entryX: -100,
    entryY: -220,
    entryRotate: 16,
    restTop: '10%',
    restLeft: '28%',
    restRotate: 4,
    scatterX: -110,
    scatterY: -210,
    scatterRotate: 14,
    zIndex: 11,
    widthClass: 'w-[76px] sm:w-40 md:w-48',
  },
  // 3. Top-center-right
  {
    entryX: 120,
    entryY: -220,
    entryRotate: -16,
    restTop: '10%',
    restLeft: '53%',
    restRotate: -4,
    scatterX: 140,
    scatterY: -200,
    scatterRotate: -15,
    zIndex: 12,
    widthClass: 'w-[76px] sm:w-36 md:w-44',
  },
  // 4. Top-right
  {
    entryX: 280,
    entryY: -180,
    entryRotate: 22,
    restTop: '12%',
    restLeft: '76%',
    restRotate: 8,
    scatterX: 240,
    scatterY: -120,
    scatterRotate: 24,
    zIndex: 15,
    widthClass: 'w-[76px] sm:w-38 md:w-44',
  },
  // 5. Mid-left upper
  {
    entryX: -300,
    entryY: -40,
    entryRotate: -15,
    restTop: '31%',
    restLeft: '2%',
    restRotate: -5,
    scatterX: -240,
    scatterY: -40,
    scatterRotate: -16,
    zIndex: 12,
    widthClass: 'w-[68px] sm:w-36 md:w-44',
  },
  // 6. Mid-right upper
  {
    entryX: 300,
    entryY: -30,
    entryRotate: 17,
    restTop: '32%',
    restLeft: '78%',
    restRotate: 6,
    scatterX: 240,
    scatterY: -30,
    scatterRotate: 18,
    zIndex: 13,
    widthClass: 'w-[68px] sm:w-36 md:w-44',
  },
  // 7. Mid-left lower
  {
    entryX: -300,
    entryY: 110,
    entryRotate: 14,
    restTop: '54%',
    restLeft: '2%',
    restRotate: 5,
    scatterX: -240,
    scatterY: 90,
    scatterRotate: 16,
    zIndex: 13,
    widthClass: 'w-[72px] sm:w-40 md:w-48',
  },
  // 8. Mid-right lower
  {
    entryX: 300,
    entryY: 120,
    entryRotate: -16,
    restTop: '55%',
    restLeft: '77%',
    restRotate: -6,
    scatterX: 240,
    scatterY: 100,
    scatterRotate: -18,
    zIndex: 14,
    widthClass: 'w-[72px] sm:w-40 md:w-48',
  },
  // 9. Bottom-left
  {
    entryX: -260,
    entryY: 220,
    entryRotate: 19,
    restTop: '75%',
    restLeft: '3%',
    restRotate: 6,
    scatterX: -220,
    scatterY: 150,
    scatterRotate: 20,
    zIndex: 13,
    widthClass: 'w-[76px] sm:w-40 md:w-48',
  },
  // 10. Bottom-center-left
  {
    entryX: -120,
    entryY: 260,
    entryRotate: -18,
    restTop: '77%',
    restLeft: '27%',
    restRotate: -5,
    scatterX: -120,
    scatterY: 210,
    scatterRotate: -18,
    zIndex: 11,
    widthClass: 'w-[76px] sm:w-36 md:w-44',
  },
  // 11. Bottom-center-right
  {
    entryX: 120,
    entryY: 260,
    entryRotate: 15,
    restTop: '77%',
    restLeft: '53%',
    restRotate: 5,
    scatterX: 130,
    scatterY: 210,
    scatterRotate: 17,
    zIndex: 12,
    widthClass: 'w-[76px] sm:w-38 md:w-44',
  },
  // 12. Bottom-right
  {
    entryX: 280,
    entryY: 220,
    entryRotate: -22,
    restTop: '75%',
    restLeft: '76%',
    restRotate: -7,
    scatterX: 240,
    scatterY: 150,
    scatterRotate: -21,
    zIndex: 14,
    widthClass: 'w-[76px] sm:w-40 md:w-48',
  },
];

interface FloatingPhotoCardProps {
  photo: ArchivePhotoSlot;
  placement: PhotoPlacement;
  index: number;
  scrollYProgress: MotionValue<number>;
  prefersReducedMotion: boolean | null;
}

const FloatingPhotoCard: React.FC<FloatingPhotoCardProps> = ({
  photo,
  placement,
  index,
  scrollYProgress,
  prefersReducedMotion,
}) => {
  const x = useTransform(
    scrollYProgress,
    [0, 0.75],
    [0, prefersReducedMotion ? 0 : placement.scatterX]
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.75],
    [0, prefersReducedMotion ? 0 : placement.scatterY]
  );
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.75],
    [
      placement.restRotate,
      prefersReducedMotion
        ? placement.restRotate
        : placement.restRotate + placement.scatterRotate,
    ]
  );
  const opacity = useTransform(scrollYProgress, [0, 0.65, 0.92], [1, 0.95, 0.2]);

  return (
    <motion.div
      style={{
        top: placement.restTop,
        left: placement.restLeft,
        zIndex: placement.zIndex,
        x,
        y,
        rotate,
        opacity,
      }}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : {
              opacity: 0,
              x: placement.entryX,
              y: placement.entryY,
              rotate: placement.entryRotate,
              scale: 0.92,
            }
      }
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: 1.05,
        delay: 0.12 + index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              scale: 1.04,
              zIndex: 25,
              transition: { duration: 0.25 },
            }
      }
      className={`absolute ${placement.widthClass} ${
        placement.hideOnSmall ? 'hidden md:block' : 'block'
      }`}
    >
      <ScrapbookPhoto
        src={photo.src}
        alt={photo.alt}
        caption={photo.caption}
        dateLabel={photo.dateLabel}
        crop={photo.crop}
        placeholderTone={photo.placeholderTone}
        placeholderNote={photo.placeholderNote}
        showTape={index % 2 === 0}
        carriedBadge={Boolean(photo.carryToJanuary)}
        compact
      />
    </motion.div>
  );
};

interface CutoutLetterProps {
  item: CutoutChar;
  index: number;
  delay: number;
  sizeClass: string;
  scrollYProgress: MotionValue<number>;
  smoothVelocity: MotionValue<number>;
  prefersReducedMotion: boolean | null;
}

const CutoutLetter: React.FC<CutoutLetterProps> = ({
  item,
  index,
  delay,
  sizeClass,
  scrollYProgress,
  smoothVelocity,
  prefersReducedMotion,
}) => {
  const dir = index % 2 === 0 ? 1 : -1;
  const scrollTilt = useTransform(scrollYProgress, [0, 0.35], [0, dir * 13]);
  const velocityShake = useTransform(smoothVelocity, [-1.5, 0, 1.5], [-dir * 14, 0, dir * 14]);
  const velocityY = useTransform(smoothVelocity, [-1.5, 0, 1.5], [-dir * 7, 0, dir * 7]);

  const combinedRotate = useTransform(
    [scrollTilt, velocityShake],
    ([t, v]: number[]) => item.rotate + (prefersReducedMotion ? 0 : t + v)
  );
  const combinedY = useTransform(
    velocityY,
    (v) => item.yOffset + (prefersReducedMotion ? 0 : v)
  );

  return (
    <motion.img
      src={item.src}
      alt=""
      style={{
        rotate: combinedRotate,
        y: combinedY,
      }}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: 14, rotate: item.rotate * 2 }
      }
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`${sizeClass} w-auto object-contain drop-shadow-[0_4px_8px_rgba(58,44,36,0.22)]`}
    />
  );
};

interface ArchiveSectionProps {
  onOpenMemoryBook: () => void;
}

export const ArchiveSection: React.FC<ArchiveSectionProps> = ({
  onOpenMemoryBook,
}) => {
  const { archivePhotos, sectionTexts } = useArchive();
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 240,
    damping: 18,
    mass: 0.5,
  });

  const centerScale = useTransform(
    scrollYProgress,
    [0, 0.6],
    [1, prefersReducedMotion ? 1 : 0.96]
  );
  const centerOpacity = useTransform(scrollYProgress, [0, 0.72, 0.95], [1, 1, 0.35]);

  return (
    <section
      id="archive"
      ref={sectionRef}
      aria-labelledby="archive-heading"
      className="relative min-h-[106vh] sm:min-h-[100vh] pt-28 sm:pt-20 pb-14 flex flex-col items-center justify-center overflow-x-clip bg-[#F7F2E9]"
    >
      {/* Subtle warm radial paper glow that fades cleanly into #F7F2E9 at all edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(252,249,242,0.85)_0%,rgba(247,242,233,0.4)_55%,rgba(247,242,233,0)_100%)]"
      />

      {/* 12 Replaceable Scrapbook Photos: gather on load, fan outward on scroll */}
      <div aria-hidden="false" className="absolute inset-0 max-w-7xl mx-auto pointer-events-none sm:pointer-events-auto">
        {archivePhotos.map((photo, idx) => (
          <FloatingPhotoCard
            key={photo.id}
            photo={photo}
            placement={PHOTO_PLACEMENTS[idx % PHOTO_PLACEMENTS.length]}
            index={idx}
            scrollYProgress={scrollYProgress}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>

      {/* Center Editorial Focal Zone — crisp & clear without any blurred box */}
      <motion.div
        style={{ scale: centerScale, opacity: centerOpacity }}
        className="relative z-30 max-w-xl mx-auto px-5 sm:px-8 py-6 text-center flex flex-col items-center"
      >

        <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#6E5A4F] font-medium mb-4">
          {sectionTexts.archiveKicker}
        </p>

        {/* Cutout Collage Heading: "2026 Archive" */}
        <h1
          id="archive-heading"
          aria-label="2026 Archive"
          className="flex flex-col items-center gap-2 sm:gap-3 mb-5 select-none"
        >
          <span className="sr-only">2026 Archive</span>

          {/* "2026" row */}
          <span aria-hidden="true" className="flex items-center justify-center gap-1.5 sm:gap-2.5">
            {YEAR_CUTOUTS.map((item, i) => (
              <CutoutLetter
                key={`yr-${i}`}
                item={item}
                index={i}
                delay={0.05 * i}
                sizeClass="h-10 sm:h-16 md:h-20"
                scrollYProgress={scrollYProgress}
                smoothVelocity={smoothVelocity}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </span>

          {/* "Archive" row */}
          <span aria-hidden="true" className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap">
            {ARCHIVE_CUTOUTS.map((item, i) => (
              <CutoutLetter
                key={`arch-${i}`}
                item={item}
                index={i + YEAR_CUTOUTS.length}
                delay={0.22 + 0.045 * i}
                sizeClass="h-9 sm:h-14 md:h-[4.25rem]"
                scrollYProgress={scrollYProgress}
                smoothVelocity={smoothVelocity}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </span>
        </h1>

        {/* "Dear 2026, you were a lot" with React Bits ScrollReveal */}
        <div className="mb-7">
          <ScrollReveal
            baseOpacity={0.9}
            enableBlur={true}
            blurStrength={2}
            baseRotation={1.5}
            rotationEnd="top 45%"
            wordAnimationEnd="top 45%"
            textClassName="font-serif-editorial italic text-xl sm:text-2xl md:text-[1.7rem] text-[#5C493E] tracking-tight"
          >
            {sectionTexts.archiveSubtitle}
          </ScrollReveal>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onOpenMemoryBook}
          className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-sm font-medium tracking-wide shadow-[0_10px_24px_-8px_rgba(58,44,36,0.45)] hover:bg-[#523F35] active:scale-[0.98] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66969]"
        >
          <BookOpen className="w-4 h-4 text-[#E7C2BF] transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
          <span>{sectionTexts.archiveCta}</span>
        </button>

        <div className="mt-7 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#6E5A4F]/80">
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" aria-hidden="true" />
          <span>Scroll to scatter &amp; reveal</span>
        </div>
      </motion.div>
    </section>
  );
};

export default ArchiveSection;

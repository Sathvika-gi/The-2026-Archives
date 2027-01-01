import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Film, X, Clapperboard } from 'lucide-react';
import { type FilmClipSlot } from '../data/archiveContent';
import { useArchive } from '../context/ArchiveContext';
import ScrollReveal from './ScrollReveal';

const POSTER_TONE: Record<FilmClipSlot['placeholderTone'], string> = {
  rose: 'from-[#4A3233] via-[#6B484A] to-[#8C6161]',
  sepia: 'from-[#423429] via-[#634E3D] to-[#826853]',
  ivory: 'from-[#4D4238] via-[#6B5D4F] to-[#877666]',
  mocha: 'from-[#3B2D26] via-[#59443A] to-[#785D50]',
};

interface CylinderPanelProps {
  clip: FilmClipSlot;
  prefersReducedMotion: boolean | null;
  onSelect: (clip: FilmClipSlot) => void;
  isDuplicate?: boolean;
}

const CylinderPanelContent: React.FC<CylinderPanelProps> = ({
  clip,
  prefersReducedMotion,
  onSelect,
  isDuplicate = false,
}) => {
  const [posterError, setPosterError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const hasVideo = Boolean(clip.videoSrc && !videoError);
  const hasPoster = Boolean(clip.posterSrc && !posterError);

  return (
    <button
      type="button"
      onClick={() => onSelect(clip)}
      tabIndex={isDuplicate ? -1 : 0}
      aria-label={isDuplicate ? undefined : `Open video: ${clip.caption}`}
      className="relative w-full h-full overflow-hidden rounded-[4px] bg-[#18120F] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88D8D] block"
    >
      {hasVideo ? (
        <video
          src={clip.videoSrc}
          poster={hasPoster ? clip.posterSrc : undefined}
          autoPlay={!prefersReducedMotion}
          muted
          loop
          playsInline
          onError={() => setVideoError(true)}
          className="w-full h-full object-cover"
        />
      ) : hasPoster ? (
        <motion.img
          src={clip.posterSrc}
          alt={isDuplicate ? '' : clip.posterAlt}
          loading="lazy"
          onError={() => setPosterError(true)}
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className={`relative w-full h-full bg-gradient-to-br ${
            POSTER_TONE[clip.placeholderTone]
          } overflow-hidden`}
        >
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-130%', '150%'] }}
              transition={{
                duration: 5.2,
                repeat: Infinity,
                repeatDelay: 1.4,
                ease: 'easeInOut',
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/12 to-transparent skew-x-[-16deg]"
            />
          )}
        </div>
      )}
    </button>
  );
};

export const FilmSection: React.FC = () => {
  const { filmClips, sectionTexts } = useArchive();
  const prefersReducedMotion = useReducedMotion();
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [selectedClip, setSelectedClip] = useState<FilmClipSlot | null>(null);
  const isVertical = sectionTexts.filmLayout === 'vertical';
  const [radius, setRadius] = useState(isVertical ? 790 : 1180);

  const stageRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef(0);

  // All 16 clips arranged around the 360deg cylinder (22.5deg per panel)
  const ringClips = filmClips;
  const stepDeg = 360 / Math.max(ringClips.length, 1);

  // Responsive cylinder radius for horizontal (broad) vs vertical panels
  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (isVertical) {
        if (w < 640) setRadius(480);
        else if (w < 1024) setRadius(650);
        else setRadius(790);
      } else {
        if (w < 640) setRadius(720);
        else if (w < 1024) setRadius(980);
        else setRadius(1180);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [isVertical]);

  useEffect(() => {
    if (!selectedClip) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedClip(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedClip]);

  // Continuous single-direction 3D cylinder rotation
  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isHoveredOrFocused) {
        // Rotate smoothly in one direction (deg/sec)
        angleRef.current = (angleRef.current - dt * 11) % 360;
      }

      const stage = stageRef.current;
      if (stage) {
        // Push cylinder forward so the concave inner wall sits cleanly in the viewport
        stage.style.transform = `translateZ(${(radius * 0.56).toFixed(1)}px) rotateY(${angleRef.current.toFixed(3)}deg)`;
      }

      // Fade out panels that rotate behind the viewer so only the front curved arc is visible
      for (let i = 0; i < ringClips.length; i++) {
        const panel = panelRefs.current[i];
        if (!panel) continue;
        const worldDeg = ((i * stepDeg + angleRef.current) % 360 + 360) % 360;
        // 0deg is straight ahead on the back concave wall; 90..270 is behind camera
        const distFromFront = Math.min(worldDeg, 360 - worldDeg);
        const visible = distFromFront < 82;
        panel.style.opacity = visible
          ? Math.max(0, Math.min(1, (82 - distFromFront) / 22)).toFixed(2)
          : '0';
        panel.style.pointerEvents = visible ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHoveredOrFocused, prefersReducedMotion, radius, ringClips.length, stepDeg]);

  return (
    <section
      id="the-film"
      aria-labelledby="film-heading"
      className="relative pt-10 sm:pt-14 pb-8 sm:pb-12 bg-[#F7F2E9] overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 mb-6 sm:mb-8">
        <div className="max-w-xl text-center md:text-left mx-auto md:mx-0">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#A66969] font-semibold mb-2 inline-flex items-center gap-2">
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{sectionTexts.filmKicker}</span>
          </p>
          <h2
            id="film-heading"
            className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-[#3A2C24] tracking-tight"
          >
            {sectionTexts.filmHeading}
          </h2>

          {/* Film intro using React Bits ScrollReveal */}
          <div className="mt-3">
            <ScrollReveal
              baseOpacity={0.25}
              enableBlur={true}
              blurStrength={3}
              baseRotation={1.5}
              rotationEnd="top 62%"
              wordAnimationEnd="top 62%"
              textClassName="text-base sm:text-lg text-[#6E5A4F]"
            >
              {sectionTexts.filmIntro}
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* 3D Rotating Concave Cylinder Carousel — seamless on ivory paper */}
      <div
        onMouseEnter={() => setIsHoveredOrFocused(true)}
        onMouseLeave={() => setIsHoveredOrFocused(false)}
        onFocusCapture={() => setIsHoveredOrFocused(true)}
        onBlurCapture={() => setIsHoveredOrFocused(false)}
        className="relative w-full py-2 sm:py-4 overflow-x-clip"
      >
        {/* Soft ivory side vignettes so rotating panels emerge from the paper */}
        {!prefersReducedMotion && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-20 bg-gradient-to-r from-[#F7F2E9] via-[#F7F2E9]/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-20 bg-gradient-to-l from-[#F7F2E9] via-[#F7F2E9]/70 to-transparent"
            />
          </>
        )}

        {prefersReducedMotion ? (
          <div className="flex items-center gap-4 overflow-x-auto px-4 pb-2">
            {filmClips.map((clip) => (
              <div
                key={clip.id}
                className={
                  isVertical
                    ? 'w-[190px] sm:w-[240px] h-[290px] sm:h-[370px] shrink-0'
                    : 'w-[280px] sm:w-[380px] h-[210px] sm:h-[285px] shrink-0'
                }
              >
                <CylinderPanelContent
                  clip={clip}
                  prefersReducedMotion={prefersReducedMotion}
                  onSelect={(c) => setSelectedClip(c)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`relative mx-auto w-full flex items-center justify-center ${
              isVertical
                ? 'h-[320px] sm:h-[410px] md:h-[450px]'
                : 'h-[255px] sm:h-[335px] md:h-[395px]'
            }`}
            style={{ perspective: isVertical ? '950px' : '1150px' }}
          >
            {/* Rotating 3D Cylinder Ring */}
            <div
              ref={stageRef}
              className={`relative ${
                isVertical
                  ? 'w-[175px] sm:w-[235px] md:w-[285px] h-[280px] sm:h-[370px] md:h-[420px]'
                  : 'w-[270px] sm:w-[370px] md:w-[440px] h-[205px] sm:h-[280px] md:h-[330px]'
              }`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {ringClips.map((clip, i) => (
                <div
                  key={clip.id}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="absolute inset-0"
                  style={{
                    transform: `rotateY(${i * stepDeg}deg) translateZ(${-radius}px)`,
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <CylinderPanelContent
                    clip={clip}
                    prefersReducedMotion={prefersReducedMotion}
                    onSelect={(c) => setSelectedClip(c)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== VIDEO CLIP PLAYER MODAL ==================== */}
      <AnimatePresence>
        {selectedClip && (
          <motion.div
            key={selectedClip.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="clip-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#221914]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedClip(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-2xl bg-[#2A201B] text-[#FCF9F2] border border-[#FCF9F2]/12 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#FCF9F2]/10">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C88D8D]">
                    {selectedClip.title} · {selectedClip.durationLabel}
                  </span>
                  <h3
                    id="clip-modal-title"
                    className="font-serif-editorial italic text-xl sm:text-2xl text-[#FCF9F2]"
                  >
                    {selectedClip.caption}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClip(null)}
                  aria-label="Close video player"
                  className="p-2 rounded-full hover:bg-[#FCF9F2]/10 text-[#FCF9F2] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="aspect-video bg-[#18120F] flex items-center justify-center">
                {selectedClip.videoSrc ? (
                  <video
                    src={selectedClip.videoSrc}
                    poster={selectedClip.posterSrc || undefined}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="p-8 text-center max-w-md">
                    <Clapperboard
                      className="w-10 h-10 text-[#C88D8D] mx-auto mb-3 opacity-80"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <p className="font-serif-editorial text-xl text-[#FCF9F2]">
                      Video slot ready for your clip
                    </p>
                    <p className="mt-2 text-sm text-[#D9CCC1] leading-relaxed">
                      Upload a video in <code className="px-1.5 py-0.5 rounded bg-[#FCF9F2]/10 text-xs">/admin_newyear</code>{' '}
                      or drop your file into{' '}
                      <code className="px-1.5 py-0.5 rounded bg-[#FCF9F2]/10 text-xs">
                        public/media/videos/
                      </code>
                      .
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default FilmSection;

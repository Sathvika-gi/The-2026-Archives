import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Camera } from 'lucide-react';
import type { MonthPhotoSlot } from '../data/archiveContent';

interface HangingPhotoItemProps {
  photo: MonthPhotoSlot;
  index: number;
}

const HangingPhotoItem: React.FC<HangingPhotoItemProps> = ({ photo, index }) => {
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const [localShake, setLocalShake] = useState(0);
  const hasValidImage = Boolean(photo.src && photo.src.trim().length > 0 && !imgError);

  const restTilt = index % 2 === 0 ? -2.2 : 2.4;
  const clipType = index % 3; // 0: wooden clothespin, 1: binder clip, 2: paperclip

  const triggerSwing = () => {
    if (!prefersReducedMotion) {
      setLocalShake((s) => s + 1);
    }
  };

  return (
    <motion.div
      key={`${photo.id}-${localShake}`}
      drag={!prefersReducedMotion}
      dragConstraints={{ left: -28, right: 28, top: -10, bottom: 18 }}
      dragElastic={0.45}
      dragSnapToOrigin
      onTap={triggerSwing}
      onHoverStart={triggerSwing}
      onDragEnd={triggerSwing}
      initial={{ rotate: restTilt }}
      animate={
        prefersReducedMotion
          ? { rotate: restTilt }
          : localShake > 0
          ? {
              rotate: [
                restTilt,
                restTilt - 10,
                restTilt + 8,
                restTilt - 5,
                restTilt + 3,
                restTilt,
              ],
            }
          : { rotate: restTilt }
      }
      transition={{
        duration: 1.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformOrigin: 'top center' }}
      className="relative inline-flex flex-col items-center shrink-0 cursor-grab active:cursor-grabbing touch-pan-y select-none pt-4"
    >
      {/* Realistic SVG Clothespin / Binder Clip / Paperclip */}
      <div
        aria-hidden="true"
        className="absolute -top-3.5 z-20 flex flex-col items-center pointer-events-none drop-shadow-[0_3px_4px_rgba(58,44,36,0.32)]"
      >
        {clipType === 0 && (
          /* Realistic Wooden Clothespin */
          <svg width="22" height="44" viewBox="0 0 22 44" fill="none">
            <defs>
              <linearGradient id="woodGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#B8824B" />
                <stop offset="35%" stopColor="#E1B27B" />
                <stop offset="70%" stopColor="#CE975D" />
                <stop offset="100%" stopColor="#9E6A36" />
              </linearGradient>
            </defs>
            {/* Back prong */}
            <path d="M7 2 L15 2 L14 40 L8 40 Z" fill="#9E6A36" opacity="0.55" />
            {/* Front sculpted wooden body */}
            <path
              d="M6.5 1.5 C6.5 0.7 7.2 0 8 0 L14 0 C14.8 0 15.5 0.7 15.5 1.5 L14.8 18 L15.6 20 L14.6 41.5 C14.5 42.3 13.8 43 13 43 L9 43 C8.2 43 7.5 42.3 7.4 41.5 L6.4 20 L7.2 18 Z"
              fill="url(#woodGrad)"
              stroke="#7A4F24"
              strokeWidth="0.6"
            />
            {/* Wood grain lines */}
            <line x1="9.5" y1="3" x2="9.2" y2="39" stroke="#8C5B2B" strokeOpacity="0.28" strokeWidth="0.6" />
            <line x1="12.6" y1="5" x2="12.4" y2="41" stroke="#FFF2DC" strokeOpacity="0.35" strokeWidth="0.5" />
            {/* Metallic wire spring coil */}
            <rect x="4.5" y="17.2" width="13" height="3.2" rx="1.2" fill="#A9ADB2" stroke="#5E6368" strokeWidth="0.6" />
            <line x1="5.5" y1="18.2" x2="16.5" y2="18.2" stroke="#F4F6F8" strokeWidth="0.7" />
            <circle cx="5.2" cy="18.8" r="1.4" fill="#8C9196" stroke="#4A4E52" strokeWidth="0.5" />
            <circle cx="16.8" cy="18.8" r="1.4" fill="#8C9196" stroke="#4A4E52" strokeWidth="0.5" />
          </svg>
        )}

        {clipType === 1 && (
          /* Realistic Black Steel Binder Clip */
          <svg width="34" height="36" viewBox="0 0 34 36" fill="none">
            <defs>
              <linearGradient id="binderSteel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B3532" />
                <stop offset="50%" stopColor="#1E1A18" />
                <stop offset="100%" stopColor="#0F0D0C" />
              </linearGradient>
            </defs>
            {/* Chrome wire handles */}
            <path
              d="M12 16 C10 6 12 2 17 2 C22 2 24 6 22 16"
              stroke="#B8BCC2"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M12.5 15.5 C10.8 6.5 12.5 2.8 17 2.8 C21.5 2.8 23.2 6.5 21.5 15.5"
              stroke="#F3F5F7"
              strokeWidth="0.7"
              strokeLinecap="round"
              fill="none"
            />
            {/* Triangular folded steel clamp */}
            <path
              d="M5 17 L29 17 L31 31.5 C31 32.8 30 33.5 28.8 33.5 L5.2 33.5 C4 33.5 3 32.8 3 31.5 Z"
              fill="url(#binderSteel)"
              stroke="#080706"
              strokeWidth="0.7"
            />
            {/* Rolled silver top lip & highlight */}
            <rect x="6" y="15.5" width="22" height="2.8" rx="1.2" fill="#2A2523" stroke="#5E5651" strokeWidth="0.5" />
            <line x1="6" y1="31.5" x2="28" y2="31.5" stroke="#6E6660" strokeOpacity="0.45" strokeWidth="0.8" />
          </svg>
        )}

        {clipType === 2 && (
          /* Realistic Brushed-Metal Paperclip */
          <svg width="18" height="38" viewBox="0 0 18 38" fill="none">
            <path
              d="M5.5 13 L5.5 28 C5.5 31.2 12.5 31.2 12.5 28 L12.5 7.5 C12.5 3 4.5 3 4.5 7.5 L4.5 29 C4.5 34.5 14 34.5 14 29 L14 11"
              stroke="#7A7671"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M5.5 13 L5.5 28 C5.5 31.2 12.5 31.2 12.5 28 L12.5 7.5 C12.5 3 4.5 3 4.5 7.5 L4.5 29 C4.5 34.5 14 34.5 14 29 L14 11"
              stroke="#ECE9E4"
              strokeWidth="0.85"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        )}
      </div>

      {/* Polaroid mount adapts naturally to uploaded photo's exact dimensions */}
      <div className="inline-block bg-[#FCF9F2] p-2 pb-3 rounded-[3px] shadow-[0_14px_28px_-10px_rgba(58,44,36,0.34)] border border-[#3A2C24]/12">
        {hasValidImage ? (
          <img
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            onError={() => setImgError(true)}
            className="block w-auto h-auto max-w-[145px] sm:max-w-[230px] max-h-[210px] sm:max-h-[280px] rounded-[2px]"
          />
        ) : (
          <div className="w-[125px] sm:w-[165px] h-[155px] sm:h-[200px] bg-gradient-to-br from-[#EDE1D1] via-[#E4D3BE] to-[#D6C0A5] flex items-center justify-center rounded-[2px] border border-[#5C4534]/12">
            <Camera className="w-5 h-5 text-[#5C4534]/55" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

interface HangingPhotoThreadProps {
  photos: MonthPhotoSlot[];
}

export const HangingPhotoThread: React.FC<HangingPhotoThreadProps> = ({
  photos,
}) => {
  const [perRow, setPerRow] = useState(2);

  // Mobile-first: 2 photos per twine row on phones, 4 per row on desktop
  useEffect(() => {
    const updatePerRow = () => {
      setPerRow(window.innerWidth < 640 ? 2 : 4);
    };
    updatePerRow();
    window.addEventListener('resize', updatePerRow);
    return () => window.removeEventListener('resize', updatePerRow);
  }, []);

  const rows: MonthPhotoSlot[][] = [];
  for (let i = 0; i < photos.length; i += perRow) {
    rows.push(photos.slice(i, i + perRow));
  }

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xs uppercase tracking-[0.22em] text-[#6E5A4F] font-semibold">
          Memory Thread
        </h4>
        <p className="text-xs text-[#6E5A4F]/85 mt-0.5">
          Tap or slide any photo to swing it on the thread.
        </p>
      </div>

      {/* Hanging Twine Rows — no scrollbar, new row created automatically */}
      <div className="space-y-8 pt-2">
        {rows.map((rowPhotos, rowIdx) => (
          <div key={rowIdx} className="relative pt-2 pb-4 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 34"
              preserveAspectRatio="none"
              className="w-full h-7 pointer-events-none select-none -mb-5 drop-shadow-[0_2px_2px_rgba(58,44,36,0.18)]"
            >
              <path
                d="M 0,6 Q 500,32 1000,6"
                fill="none"
                stroke="#B98E5C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 0,6 Q 500,32 1000,6"
                fill="none"
                stroke="#E5C396"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d="M 0,7 Q 500,33 1000,7"
                fill="none"
                stroke="#6E4E2E"
                strokeOpacity="0.35"
                strokeWidth="0.9"
              />
            </svg>

            <div className="relative z-10 flex items-start justify-around gap-3 sm:gap-6 px-2 sm:px-3">
              {rowPhotos.map((photo, idxInRow) => (
                <HangingPhotoItem
                  key={photo.id}
                  photo={photo}
                  index={rowIdx * perRow + idxInRow}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HangingPhotoThread;

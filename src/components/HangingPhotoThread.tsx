import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Camera, Plus, Wind, Trash2 } from 'lucide-react';
import type { MonthPhotoSlot } from '../data/archiveContent';

interface HangingPhotoItemProps {
  photo: MonthPhotoSlot;
  index: number;
  shakeWave: number;
  canRemove: boolean;
  onRemove?: () => void;
}

const HangingPhotoItem: React.FC<HangingPhotoItemProps> = ({
  photo,
  index,
  shakeWave,
  canRemove,
  onRemove,
}) => {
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
      key={`${photo.id}-${shakeWave}-${localShake}`}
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
          : localShake > 0 || shakeWave > 0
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
      className="relative flex flex-col items-center shrink-0 cursor-grab active:cursor-grabbing touch-pan-y select-none group pt-4"
    >
      {/* Clothespin / Binder Clip / Paperclip attaching photo to the twine */}
      <div
        aria-hidden="true"
        className="absolute -top-1.5 z-20 flex flex-col items-center pointer-events-none"
      >
        {clipType === 0 && (
          /* Wooden Clothespin */
          <div className="w-3 h-8 rounded-[2px] bg-gradient-to-b from-[#D8A468] via-[#C68E52] to-[#B0793F] border border-[#7C5228]/40 shadow-sm flex flex-col justify-between py-1.5">
            <span className="w-full h-[1.5px] bg-[#7C5228]/40" />
            <span className="w-full h-[2px] bg-[#8E8B84]/70" />
          </div>
        )}
        {clipType === 1 && (
          /* Black Binder Clip */
          <div className="flex flex-col items-center">
            <div className="w-3.5 h-3.5 rounded-t-full border-2 border-[#7A726B] -mb-1" />
            <div className="w-6 h-3.5 rounded-[2px] bg-[#2C2522] border border-black/40 shadow-sm" />
          </div>
        )}
        {clipType === 2 && (
          /* Metal Paperclip */
          <div className="w-2.5 h-7 rounded-full border-2 border-[#8D847B] bg-transparent shadow-xs" />
        )}
      </div>

      {/* Natural-aspect-ratio hanging Polaroid / Print */}
      <div className="relative bg-[#FCF9F2] p-2 pb-3 rounded-[3px] shadow-[0_14px_28px_-10px_rgba(58,44,36,0.34)] border border-[#3A2C24]/12">
        {canRemove && onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label="Remove photo from thread"
            className="absolute -top-2 -right-2 z-30 w-6 h-6 rounded-full bg-[#3A2C24] text-[#FCF9F2] flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer shadow-sm"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
          </button>
        )}

        {hasValidImage ? (
          <img
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            onError={() => setImgError(true)}
            className="block w-auto h-auto max-w-[138px] sm:max-w-[210px] max-h-[175px] sm:max-h-[250px] object-contain rounded-[2px]"
          />
        ) : (
          <div className="w-[125px] sm:w-[165px] h-[155px] sm:h-[200px] bg-gradient-to-br from-[#EDE1D1] via-[#E4D3BE] to-[#D6C0A5] flex flex-col items-center justify-center p-3 text-center rounded-[2px] border border-[#5C4534]/12">
            <Camera className="w-5 h-5 text-[#5C4534]/55 mb-1.5" strokeWidth={1.5} />
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#5C4534]/70">
              Empty Slot
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

interface HangingPhotoThreadProps {
  photos: MonthPhotoSlot[];
  onAddPhoto: (file: File) => Promise<void>;
  onRemoveExtraPhoto: (photoId: string) => Promise<void>;
  protectedCount: number;
}

export const HangingPhotoThread: React.FC<HangingPhotoThreadProps> = ({
  photos,
  onAddPhoto,
  onRemoveExtraPhoto,
  protectedCount,
}) => {
  const [shakeWave, setShakeWave] = useState(0);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xs uppercase tracking-[0.22em] text-[#6E5A4F] font-semibold">
            Memory Thread ({photos.length} {photos.length === 1 ? 'photo' : 'photos'})
          </h4>
          <p className="text-xs text-[#6E5A4F]/85 mt-0.5">
            Tap, drag, or slide any photo to swing it on the thread.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShakeWave((w) => w + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#3A2C24]/18 bg-[#FCF9F2] text-[#3A2C24] text-xs font-medium hover:bg-[#EFE7D8] transition-colors cursor-pointer"
          >
            <Wind className="w-3.5 h-3.5 text-[#A66969]" aria-hidden="true" />
            <span>Shake thread</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-xs font-medium hover:bg-[#523F35] transition-colors cursor-pointer shadow-xs">
            <Plus className="w-3.5 h-3.5 text-[#E7C2BF]" aria-hidden="true" />
            <span>Add photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={async (e) => {
                const files = Array.from(e.target.files ?? []);
                for (const file of files) {
                  await onAddPhoto(file);
                }
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Hanging Twine Rows — no scrollbar, new row created automatically */}
      <div className="space-y-8 pt-2">
        {rows.map((rowPhotos, rowIdx) => (
          <div key={rowIdx} className="relative pt-2 pb-4 overflow-x-clip">
            {/* Curved Twine String SVG spanning full width */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 34"
              preserveAspectRatio="none"
              className="w-full h-7 pointer-events-none select-none -mb-5"
            >
              <path
                d="M 0,6 Q 500,32 1000,6"
                fill="none"
                stroke="#B68E62"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 0,6.8 Q 500,32.8 1000,6.8"
                fill="none"
                stroke="#7A5A38"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
            </svg>

            {/* Photos hanging along the twine */}
            <div className="relative z-10 flex items-start justify-around gap-3 sm:gap-6 px-2 sm:px-3">
              {rowPhotos.map((photo, idxInRow) => {
                const globalIndex = rowIdx * perRow + idxInRow;
                return (
                  <HangingPhotoItem
                    key={photo.id}
                    photo={photo}
                    index={globalIndex}
                    shakeWave={shakeWave}
                    canRemove={globalIndex >= protectedCount}
                    onRemove={() => onRemoveExtraPhoto(photo.id)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HangingPhotoThread;

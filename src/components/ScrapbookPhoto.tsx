import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import type { PhotoCrop } from '../data/archiveContent';

export interface ScrapbookPhotoProps {
  src: string;
  alt: string;
  caption?: string;
  dateLabel?: string;
  crop?: PhotoCrop;
  placeholderTone?: 'ivory' | 'rose' | 'sepia' | 'sage' | 'mocha';
  placeholderNote?: string;
  showTape?: boolean;
  carriedBadge?: boolean;
  className?: string;
  compact?: boolean;
}

const TONE_CLASSES: Record<
  NonNullable<ScrapbookPhotoProps['placeholderTone']>,
  { bg: string; accent: string; ring: string }
> = {
  ivory: {
    bg: 'from-[#EFE8DA] via-[#E8DEC9] to-[#DDD0B8]',
    accent: 'text-[#6E5A4F]',
    ring: 'border-[#3A2C24]/12',
  },
  rose: {
    bg: 'from-[#F1E1DF] via-[#E7CECB] to-[#DAB8B4]',
    accent: 'text-[#875050]',
    ring: 'border-[#A66969]/20',
  },
  sepia: {
    bg: 'from-[#EDE1D1] via-[#E1CEB6] to-[#D2BA9B]',
    accent: 'text-[#5C4534]',
    ring: 'border-[#5C4534]/15',
  },
  sage: {
    bg: 'from-[#E5EAE1] via-[#D6DED0] to-[#C4D0BC]',
    accent: 'text-[#4C5947]',
    ring: 'border-[#4C5947]/15',
  },
  mocha: {
    bg: 'from-[#E6DDD6] via-[#D5C6BA] to-[#C3B0A1]',
    accent: 'text-[#4A382E]',
    ring: 'border-[#4A382E]/15',
  },
};

const CROP_ASPECT: Record<PhotoCrop, string> = {
  portrait: 'aspect-[3/4]',
  landscape: 'aspect-[4/3]',
  square: 'aspect-square',
};

export const ScrapbookPhoto: React.FC<ScrapbookPhotoProps> = ({
  src,
  alt,
  crop = 'square',
  placeholderTone = 'ivory',
  carriedBadge = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const hasValidImage = Boolean(src && src.trim().length > 0 && !imgError);
  const tone = TONE_CLASSES[placeholderTone];

  return (
    <figure
      className={`relative rounded-lg shadow-[0_12px_26px_-8px_rgba(58,44,36,0.28)] select-none ${className}`}
    >
      {carriedBadge && (
        <span className="absolute -top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-[#C88D8D] text-[#FCF9F2] text-[9px] sm:text-[10px] tracking-wide font-medium shadow-xs">
          Carried to Jan
        </span>
      )}

      <div
        className={`relative w-full overflow-hidden rounded-lg ${CROP_ASPECT[crop]} bg-[#EFE7D8]`}
      >
        {hasValidImage ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className={`w-full h-full bg-gradient-to-br ${tone.bg} flex items-center justify-center border ${tone.ring} rounded-lg`}
          >
            <Camera
              className={`w-5 h-5 opacity-55 ${tone.accent}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </figure>
  );
};

export default ScrapbookPhoto;

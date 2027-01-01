import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ARCHIVE_PHOTOS,
  MEMORY_BOOK_MONTHS,
  FILM_CLIPS,
  LETTER_CONTENT,
  type ArchivePhotoSlot,
  type MonthChapter,
  type MonthPhotoSlot,
  type FilmClipSlot,
  type LetterContent,
} from '../data/archiveContent';
import {
  loadAllMediaUrls,
  loadContentOverrides,
  saveContentOverrides,
  saveMediaBlob,
  deleteMediaBlob,
  clearAllStoredData,
} from '../utils/mediaStore';

export interface SectionTexts {
  archiveKicker: string;
  archiveSubtitle: string;
  archiveCta: string;
  bookKicker: string;
  bookHeading: string;
  bookClosedHint: string;
  bookOpenHint: string;
  filmKicker: string;
  filmHeading: string;
  filmIntro: string;
  filmLayout: 'horizontal' | 'vertical';
  letterKicker: string;
  letterHeading: string;
}

export const DEFAULT_SECTION_TEXTS: SectionTexts = {
  archiveKicker: "Sathvika's Year in Review",
  archiveSubtitle: 'Dear 2026, you were a lot',
  archiveCta: 'Open the memory book',
  bookKicker: 'The Memory Book',
  bookHeading: 'Twelve Months, One Me',
  bookClosedHint: 'Hover or tap to inspect the cover, then open the book to January.',
  bookOpenHint: 'Flip through each month of 2026, or open a chapter for the full story.',
  filmKicker: 'The Film',
  filmHeading: 'If 2026 Were a Film',
  filmIntro: "The moments that couldn't stay still — held in motion, just as they felt.",
  filmLayout: 'horizontal',
  letterKicker: 'The Letter',
  letterHeading: 'A Letter to January Me',
};

interface ContentOverrides {
  archivePhotos?: ArchivePhotoSlot[];
  months?: MonthChapter[];
  filmClips?: FilmClipSlot[];
  letter?: LetterContent;
  sectionTexts?: SectionTexts;
}

interface ArchiveContextValue {
  isHydrated: boolean;
  archivePhotos: ArchivePhotoSlot[];
  months: MonthChapter[];
  filmClips: FilmClipSlot[];
  letter: LetterContent;
  sectionTexts: SectionTexts;
  updateSectionTexts: (patch: Partial<SectionTexts>) => Promise<void>;
  updateArchivePhoto: (id: string, patch: Partial<ArchivePhotoSlot>) => Promise<void>;
  uploadArchivePhotoFile: (id: string, file: File) => Promise<void>;
  clearArchivePhotoFile: (id: string) => Promise<void>;
  updateMonth: (monthId: string, patch: Partial<MonthChapter>) => Promise<void>;
  uploadMonthPhotoFile: (
    monthId: string,
    photoId: string,
    file: File
  ) => Promise<void>;
  updateMonthPhotoMeta: (
    monthId: string,
    photoId: string,
    patch: Partial<MonthPhotoSlot>
  ) => Promise<void>;
  clearMonthPhotoFile: (monthId: string, photoId: string) => Promise<void>;
  addMonthGalleryPhoto: (monthId: string, file: File) => Promise<void>;
  removeMonthGalleryPhoto: (monthId: string, photoId: string) => Promise<void>;
  updateFilmClip: (clipId: string, patch: Partial<FilmClipSlot>) => Promise<void>;
  uploadFilmVideoFile: (clipId: string, file: File) => Promise<void>;
  clearFilmVideoFile: (clipId: string) => Promise<void>;
  uploadFilmPosterFile: (clipId: string, file: File) => Promise<void>;
  updateLetter: (patch: Partial<LetterContent>) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

function applyMediaUrls(
  photos: ArchivePhotoSlot[],
  months: MonthChapter[],
  clips: FilmClipSlot[],
  mediaUrls: Record<string, string>
): {
  photos: ArchivePhotoSlot[];
  months: MonthChapter[];
  clips: FilmClipSlot[];
} {
  const nextPhotos = photos.map((p) => ({
    ...p,
    src: mediaUrls[`archive:${p.id}`] ?? p.src,
  }));

  const carried = nextPhotos.find((p) => p.carryToJanuary) ?? nextPhotos[0];

  const nextMonths = months.map((m, idx) => {
    const updatedPhotos: [MonthPhotoSlot, MonthPhotoSlot] = [
      {
        ...m.photos[0],
        src:
          idx === 0 && m.photos[0].carriedFromArchive
            ? carried.src
            : mediaUrls[`month:${m.id}:${m.photos[0].id}`] ?? m.photos[0].src,
        caption:
          idx === 0 && m.photos[0].carriedFromArchive
            ? `${carried.caption} (carried from Archive)`
            : m.photos[0].caption,
      },
      {
        ...m.photos[1],
        src: mediaUrls[`month:${m.id}:${m.photos[1].id}`] ?? m.photos[1].src,
      },
    ];

    const updatedGallery = m.chapterGallery.map((g) => ({
      ...g,
      src: mediaUrls[`month:${m.id}:${g.id}`] ?? g.src,
    }));

    return {
      ...m,
      photos: updatedPhotos,
      chapterGallery: updatedGallery,
    };
  });

  const nextClips = clips.map((c) => ({
    ...c,
    videoSrc: mediaUrls[`film-video:${c.id}`] ?? c.videoSrc,
    posterSrc: mediaUrls[`film-poster:${c.id}`] ?? c.posterSrc,
  }));

  return { photos: nextPhotos, months: nextMonths, clips: nextClips };
}

export const ArchiveProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [archivePhotos, setArchivePhotos] =
    useState<ArchivePhotoSlot[]>(ARCHIVE_PHOTOS);
  const [months, setMonths] = useState<MonthChapter[]>(MEMORY_BOOK_MONTHS);
  const [filmClips, setFilmClips] = useState<FilmClipSlot[]>(FILM_CLIPS);
  const [letter, setLetter] = useState<LetterContent>(LETTER_CONTENT);
  const [sectionTexts, setSectionTexts] = useState<SectionTexts>(
    DEFAULT_SECTION_TEXTS
  );

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const [urls, overrides] = await Promise.all([
          loadAllMediaUrls(),
          loadContentOverrides<ContentOverrides>(),
        ]);
        if (!active) return;

        const basePhotos = overrides?.archivePhotos ?? ARCHIVE_PHOTOS;
        const baseMonths = overrides?.months ?? MEMORY_BOOK_MONTHS;
        const baseClips =
          overrides?.filmClips && overrides.filmClips.length >= FILM_CLIPS.length
            ? overrides.filmClips
            : FILM_CLIPS.map((def) => {
                const existing = overrides?.filmClips?.find((c) => c.id === def.id);
                return existing ?? def;
              });
        const baseLetter = overrides?.letter ?? LETTER_CONTENT;
        const baseTexts = {
          ...DEFAULT_SECTION_TEXTS,
          ...(overrides?.sectionTexts ?? {}),
        };

        const resolved = applyMediaUrls(basePhotos, baseMonths, baseClips, urls);
        setMediaUrls(urls);
        setArchivePhotos(resolved.photos);
        setMonths(resolved.months);
        setFilmClips(resolved.clips);
        setLetter(baseLetter);
        setSectionTexts(baseTexts);
      } catch (err) {
        console.warn('Could not hydrate local archive store:', err);
      } finally {
        if (active) setIsHydrated(true);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const persistOverrides = useCallback(
    async (
      nextPhotos: ArchivePhotoSlot[],
      nextMonths: MonthChapter[],
      nextClips: FilmClipSlot[],
      nextLetter: LetterContent,
      nextTexts: SectionTexts = sectionTexts
    ) => {
      // Strip blob: URLs before storing JSON overrides
      const cleanPhotos = nextPhotos.map((p) => ({
        ...p,
        src: p.src.startsWith('blob:') ? '' : p.src,
      }));
      const cleanMonths = nextMonths.map((m) => ({
        ...m,
        photos: [
          {
            ...m.photos[0],
            src: m.photos[0].src.startsWith('blob:') ? '' : m.photos[0].src,
          },
          {
            ...m.photos[1],
            src: m.photos[1].src.startsWith('blob:') ? '' : m.photos[1].src,
          },
        ] as [MonthPhotoSlot, MonthPhotoSlot],
        chapterGallery: m.chapterGallery.map((g) => ({
          ...g,
          src: g.src.startsWith('blob:') ? '' : g.src,
        })),
      }));
      const cleanClips = nextClips.map((c) => ({
        ...c,
        videoSrc: c.videoSrc.startsWith('blob:') ? '' : c.videoSrc,
        posterSrc: c.posterSrc.startsWith('blob:') ? '' : c.posterSrc,
      }));

      await saveContentOverrides<ContentOverrides>({
        archivePhotos: cleanPhotos,
        months: cleanMonths,
        filmClips: cleanClips,
        letter: nextLetter,
        sectionTexts: nextTexts,
      });
    },
    [sectionTexts]
  );

  const updateSectionTexts = useCallback(
    async (patch: Partial<SectionTexts>) => {
      const nextTexts = { ...sectionTexts, ...patch };
      setSectionTexts(nextTexts);
      await persistOverrides(archivePhotos, months, filmClips, letter, nextTexts);
    },
    [archivePhotos, months, filmClips, letter, sectionTexts, persistOverrides]
  );

  const updateArchivePhoto = useCallback(
    async (id: string, patch: Partial<ArchivePhotoSlot>) => {
      const nextPhotos = archivePhotos.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      );
      const resolved = applyMediaUrls(nextPhotos, months, filmClips, mediaUrls);
      setArchivePhotos(resolved.photos);
      setMonths(resolved.months);
      await persistOverrides(resolved.photos, resolved.months, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const uploadArchivePhotoFile = useCallback(
    async (id: string, file: File) => {
      const url = await saveMediaBlob(`archive:${id}`, file);
      const isCloudUrl = !url.startsWith('blob:');
      const nextUrls = isCloudUrl ? mediaUrls : { ...mediaUrls, [`archive:${id}`]: url };
      if (!isCloudUrl) setMediaUrls(nextUrls);

      const nextPhotos = isCloudUrl
        ? archivePhotos.map((p) => (p.id === id ? { ...p, src: url } : p))
        : archivePhotos;

      const resolved = applyMediaUrls(nextPhotos, months, filmClips, nextUrls);
      setArchivePhotos(resolved.photos);
      setMonths(resolved.months);
      if (isCloudUrl) {
        await persistOverrides(resolved.photos, resolved.months, filmClips, letter);
      }
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const clearArchivePhotoFile = useCallback(
    async (id: string) => {
      await deleteMediaBlob(`archive:${id}`);
      const nextUrls = { ...mediaUrls };
      delete nextUrls[`archive:${id}`];
      setMediaUrls(nextUrls);
      const nextPhotos = archivePhotos.map((p) =>
        p.id === id ? { ...p, src: '' } : p
      );
      const resolved = applyMediaUrls(nextPhotos, months, filmClips, nextUrls);
      setArchivePhotos(resolved.photos);
      setMonths(resolved.months);
      await persistOverrides(resolved.photos, resolved.months, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const updateMonth = useCallback(
    async (monthId: string, patch: Partial<MonthChapter>) => {
      const nextMonths = months.map((m) =>
        m.id === monthId ? { ...m, ...patch } : m
      );
      setMonths(nextMonths);
      await persistOverrides(archivePhotos, nextMonths, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, persistOverrides]
  );

  const uploadMonthPhotoFile = useCallback(
    async (monthId: string, photoId: string, file: File) => {
      const url = await saveMediaBlob(`month:${monthId}:${photoId}`, file);
      const isCloudUrl = !url.startsWith('blob:');
      const nextUrls = isCloudUrl
        ? mediaUrls
        : { ...mediaUrls, [`month:${monthId}:${photoId}`]: url };
      if (!isCloudUrl) setMediaUrls(nextUrls);

      const nextMonths = isCloudUrl
        ? months.map((m) => {
            if (m.id !== monthId) return m;
            const p0 = m.photos[0].id === photoId ? { ...m.photos[0], src: url } : m.photos[0];
            const p1 = m.photos[1].id === photoId ? { ...m.photos[1], src: url } : m.photos[1];
            const gal = m.chapterGallery.map((g) => (g.id === photoId ? { ...g, src: url } : g));
            return { ...m, photos: [p0, p1] as [MonthPhotoSlot, MonthPhotoSlot], chapterGallery: gal };
          })
        : months;

      const resolved = applyMediaUrls(archivePhotos, nextMonths, filmClips, nextUrls);
      setMonths(resolved.months);
      if (isCloudUrl) {
        await persistOverrides(archivePhotos, resolved.months, filmClips, letter);
      }
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const updateMonthPhotoMeta = useCallback(
    async (monthId: string, photoId: string, patch: Partial<MonthPhotoSlot>) => {
      const nextMonths = months.map((m) => {
        if (m.id !== monthId) return m;
        const p0 =
          m.photos[0].id === photoId ? { ...m.photos[0], ...patch } : m.photos[0];
        const p1 =
          m.photos[1].id === photoId ? { ...m.photos[1], ...patch } : m.photos[1];
        const gal = m.chapterGallery.map((g) =>
          g.id === photoId ? { ...g, ...patch } : g
        );
        return {
          ...m,
          photos: [p0, p1] as [MonthPhotoSlot, MonthPhotoSlot],
          chapterGallery: gal,
        };
      });
      setMonths(nextMonths);
      await persistOverrides(archivePhotos, nextMonths, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, persistOverrides]
  );

  const clearMonthPhotoFile = useCallback(
    async (monthId: string, photoId: string) => {
      await deleteMediaBlob(`month:${monthId}:${photoId}`);
      const nextUrls = { ...mediaUrls };
      delete nextUrls[`month:${monthId}:${photoId}`];
      setMediaUrls(nextUrls);
      const nextMonths = months.map((m) => {
        if (m.id !== monthId) return m;
        const p0 = m.photos[0].id === photoId ? { ...m.photos[0], src: '' } : m.photos[0];
        const p1 = m.photos[1].id === photoId ? { ...m.photos[1], src: '' } : m.photos[1];
        const gal = m.chapterGallery.map((g) =>
          g.id === photoId ? { ...g, src: '' } : g
        );
        return {
          ...m,
          photos: [p0, p1] as [MonthPhotoSlot, MonthPhotoSlot],
          chapterGallery: gal,
        };
      });
      setMonths(nextMonths);
      await persistOverrides(archivePhotos, nextMonths, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const addMonthGalleryPhoto = useCallback(
    async (monthId: string, file: File) => {
      const newPhotoId = `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const url = await saveMediaBlob(`month:${monthId}:${newPhotoId}`, file);
      const nextUrls = { ...mediaUrls, [`month:${monthId}:${newPhotoId}`]: url };
      setMediaUrls(nextUrls);

      const newSlot: MonthPhotoSlot = {
        id: newPhotoId,
        src: url,
        alt: file.name || 'Monthly memory photo',
        caption: '',
        dateLabel: '',
        placeholderTone: 'ivory',
        placeholderNote: 'Uploaded photo',
      };

      const nextMonths = months.map((m) =>
        m.id === monthId
          ? { ...m, chapterGallery: [...m.chapterGallery, newSlot] }
          : m
      );
      setMonths(nextMonths);
      await persistOverrides(archivePhotos, nextMonths, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const removeMonthGalleryPhoto = useCallback(
    async (monthId: string, photoId: string) => {
      await deleteMediaBlob(`month:${monthId}:${photoId}`);
      const nextUrls = { ...mediaUrls };
      delete nextUrls[`month:${monthId}:${photoId}`];
      setMediaUrls(nextUrls);

      const nextMonths = months.map((m) =>
        m.id === monthId
          ? {
              ...m,
              chapterGallery: m.chapterGallery.filter((g) => g.id !== photoId),
            }
          : m
      );
      setMonths(nextMonths);
      await persistOverrides(archivePhotos, nextMonths, filmClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const updateFilmClip = useCallback(
    async (clipId: string, patch: Partial<FilmClipSlot>) => {
      const nextClips = filmClips.map((c) =>
        c.id === clipId ? { ...c, ...patch } : c
      );
      setFilmClips(nextClips);
      await persistOverrides(archivePhotos, months, nextClips, letter);
    },
    [archivePhotos, months, filmClips, letter, persistOverrides]
  );

  const uploadFilmVideoFile = useCallback(
    async (clipId: string, file: File) => {
      const url = await saveMediaBlob(`film-video:${clipId}`, file);
      const isCloudUrl = !url.startsWith('blob:');
      const nextUrls = isCloudUrl
        ? mediaUrls
        : { ...mediaUrls, [`film-video:${clipId}`]: url };
      if (!isCloudUrl) setMediaUrls(nextUrls);

      const nextClips = isCloudUrl
        ? filmClips.map((c) => (c.id === clipId ? { ...c, videoSrc: url } : c))
        : filmClips;

      const resolved = applyMediaUrls(archivePhotos, months, nextClips, nextUrls);
      setFilmClips(resolved.clips);
      if (isCloudUrl) {
        await persistOverrides(archivePhotos, months, resolved.clips, letter);
      }
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const clearFilmVideoFile = useCallback(
    async (clipId: string) => {
      await deleteMediaBlob(`film-video:${clipId}`);
      const nextUrls = { ...mediaUrls };
      delete nextUrls[`film-video:${clipId}`];
      setMediaUrls(nextUrls);
      const nextClips = filmClips.map((c) =>
        c.id === clipId ? { ...c, videoSrc: '' } : c
      );
      setFilmClips(nextClips);
      await persistOverrides(archivePhotos, months, nextClips, letter);
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const uploadFilmPosterFile = useCallback(
    async (clipId: string, file: File) => {
      const url = await saveMediaBlob(`film-poster:${clipId}`, file);
      const isCloudUrl = !url.startsWith('blob:');
      const nextUrls = isCloudUrl
        ? mediaUrls
        : { ...mediaUrls, [`film-poster:${clipId}`]: url };
      if (!isCloudUrl) setMediaUrls(nextUrls);

      const nextClips = isCloudUrl
        ? filmClips.map((c) => (c.id === clipId ? { ...c, posterSrc: url } : c))
        : filmClips;

      const resolved = applyMediaUrls(archivePhotos, months, nextClips, nextUrls);
      setFilmClips(resolved.clips);
      if (isCloudUrl) {
        await persistOverrides(archivePhotos, months, resolved.clips, letter);
      }
    },
    [archivePhotos, months, filmClips, letter, mediaUrls, persistOverrides]
  );

  const updateLetter = useCallback(
    async (patch: Partial<LetterContent>) => {
      const nextLetter = { ...letter, ...patch };
      setLetter(nextLetter);
      await persistOverrides(archivePhotos, months, filmClips, nextLetter);
    },
    [archivePhotos, months, filmClips, letter, persistOverrides]
  );

  const resetAllData = useCallback(async () => {
    await clearAllStoredData();
    setMediaUrls({});
    setArchivePhotos(ARCHIVE_PHOTOS);
    setMonths(MEMORY_BOOK_MONTHS);
    setFilmClips(FILM_CLIPS);
    setLetter(LETTER_CONTENT);
    setSectionTexts(DEFAULT_SECTION_TEXTS);
  }, []);

  return (
    <ArchiveContext.Provider
      value={{
        isHydrated,
        archivePhotos,
        months,
        filmClips,
        letter,
        sectionTexts,
        updateSectionTexts,
        updateArchivePhoto,
        uploadArchivePhotoFile,
        clearArchivePhotoFile,
        updateMonth,
        uploadMonthPhotoFile,
        updateMonthPhotoMeta,
        clearMonthPhotoFile,
        addMonthGalleryPhoto,
        removeMonthGalleryPhoto,
        updateFilmClip,
        uploadFilmVideoFile,
        clearFilmVideoFile,
        uploadFilmPosterFile,
        updateLetter,
        resetAllData,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  );
};

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used inside ArchiveProvider');
  }
  return ctx;
}

/**
 * ============================================================================
 * 2026 ARCHIVE — SATHVIKA'S CONTENT FILE
 * ============================================================================
 * Replace any photo `src`, `alt`, `caption`, `posterSrc`, `videoSrc`, or text
 * below with your own memories. Leave `src` / `videoSrc` empty ("") to display
 * the intentional editorial placeholder frames.
 *
 * Media folders:
 *  - Opening photos: public/media/archive/
 *  - Monthly photos: public/media/months/
 *  - Film posters & videos: public/media/videos/
 *  - Alphabet cutouts: public/media/cutouts/ (already cropped from your sheet)
 * ============================================================================
 */

export type PhotoCrop = 'portrait' | 'landscape' | 'square';

export interface ArchivePhotoSlot {
  id: string;
  src: string;
  alt: string;
  caption: string;
  crop: PhotoCrop;
  dateLabel: string;
  location: string;
  /** Set true on one photo to carry it forward onto January's right-hand page */
  carryToJanuary?: boolean;
  placeholderTone: 'ivory' | 'rose' | 'sepia' | 'sage' | 'mocha';
  placeholderNote: string;
}

export interface MonthPhotoSlot {
  id: string;
  src: string;
  alt: string;
  caption: string;
  dateLabel: string;
  placeholderTone: 'ivory' | 'rose' | 'sepia' | 'sage' | 'mocha';
  placeholderNote: string;
  carriedFromArchive?: boolean;
}

export interface MonthChapter {
  id: string;
  index: number;
  name: string;
  shortName: string;
  subtitle: string;
  recap: string;
  chapterTitle: string;
  chapterStory: string[];
  /** Exactly two Polaroid-style photo slots on the right page */
  photos: [MonthPhotoSlot, MonthPhotoSlot];
  /** Additional gallery slots shown inside the full-screen chapter view */
  chapterGallery: MonthPhotoSlot[];
}

export interface FilmClipSlot {
  id: string;
  title: string;
  caption: string;
  durationLabel: string;
  posterSrc: string;
  posterAlt: string;
  videoSrc: string;
  placeholderTone: 'ivory' | 'rose' | 'sepia' | 'mocha';
  sceneNote: string;
}

export interface LetterContent {
  addressedTo: string;
  dateLabel: string;
  salutation: string;
  paragraphs: string[];
  signOff: string;
  closingLine: string;
}

export const SITE_META = {
  owner: 'Sathvika',
  title: '2026 Archive',
  subtitle: 'Dear 2026, you were a lot',
  ctaLabel: 'Open the memory book',
};

/**
 * 1. ARCHIVE — 8 REPLACEABLE OPENING PHOTO SLOTS
 * Mix of portrait, landscape, and square crops.
 * Slot #1 (`carryToJanuary: true`) is carried forward to January's right-hand page.
 */
export const ARCHIVE_PHOTOS: ArchivePhotoSlot[] = [
  {
    id: 'archive-01',
    src: '', // e.g. '/media/archive/photo-01.jpg'
    alt: 'Morning light across a quiet January table — placeholder photo 1',
    caption: 'First quiet morning of January',
    crop: 'portrait',
    dateLabel: 'Jan 2026',
    location: 'Home',
    carryToJanuary: true,
    placeholderTone: 'rose',
    placeholderNote: 'Portrait 3:4 · Carried to January',
  },
  {
    id: 'archive-02',
    src: '', // e.g. '/media/archive/photo-02.jpg'
    alt: 'Golden hour walk with long shadows — placeholder photo 2',
    caption: 'Golden hour walk',
    crop: 'landscape',
    dateLabel: 'Feb 2026',
    location: 'Neighborhood',
    placeholderTone: 'sepia',
    placeholderNote: 'Landscape 4:3 · Slot 02',
  },
  {
    id: 'archive-03',
    src: '', // e.g. '/media/archive/photo-03.jpg'
    alt: 'Coffee and an open notebook — placeholder photo 3',
    caption: 'Pages & espresso',
    crop: 'square',
    dateLabel: 'Apr 2026',
    location: 'Corner café',
    placeholderTone: 'ivory',
    placeholderNote: 'Square 1:1 · Slot 03',
  },
  {
    id: 'archive-04',
    src: '', // e.g. '/media/archive/photo-04.jpg'
    alt: 'Late afternoon sky after rain — placeholder photo 4',
    caption: 'After the rain cleared',
    crop: 'portrait',
    dateLabel: 'May 2026',
    location: 'Rooftop',
    placeholderTone: 'sage',
    placeholderNote: 'Portrait 3:4 · Slot 04',
  },
  {
    id: 'archive-05',
    src: '', // e.g. '/media/archive/photo-05.jpg'
    alt: 'Summer weekend by the water — placeholder photo 5',
    caption: 'Midyear exhale',
    crop: 'landscape',
    dateLabel: 'Jul 2026',
    location: 'Coast',
    placeholderTone: 'mocha',
    placeholderNote: 'Landscape 4:3 · Slot 05',
  },
  {
    id: 'archive-06',
    src: '', // e.g. '/media/archive/photo-06.jpg'
    alt: 'Warm lamp light at midnight — placeholder photo 6',
    caption: 'Midnight desk glow',
    crop: 'square',
    dateLabel: 'Sep 2026',
    location: 'Studio',
    placeholderTone: 'rose',
    placeholderNote: 'Square 1:1 · Slot 06',
  },
  {
    id: 'archive-07',
    src: '', // e.g. '/media/archive/photo-07.jpg'
    alt: 'Crisp autumn leaves along the path — placeholder photo 7',
    caption: 'October stillness',
    crop: 'portrait',
    dateLabel: 'Oct 2026',
    location: 'Park trail',
    placeholderTone: 'sepia',
    placeholderNote: 'Portrait 3:4 · Slot 07',
  },
  {
    id: 'archive-08',
    src: '', // e.g. '/media/archive/photo-08.jpg'
    alt: 'End-of-year candlelit dinner — placeholder photo 8',
    caption: 'Year-end warmth',
    crop: 'landscape',
    dateLabel: 'Dec 2026',
    location: 'Dining table',
    placeholderTone: 'ivory',
    placeholderNote: 'Landscape 4:3 · Slot 08',
  },
  {
    id: 'archive-09',
    src: '', // e.g. '/media/archive/photo-09.jpg'
    alt: 'Sunday morning flowers by the window — placeholder photo 9',
    caption: 'Sunday stems',
    crop: 'portrait',
    dateLabel: 'Mar 2026',
    location: 'Kitchen',
    placeholderTone: 'sage',
    placeholderNote: 'Portrait 3:4 · Slot 09',
  },
  {
    id: 'archive-10',
    src: '', // e.g. '/media/archive/photo-10.jpg'
    alt: 'Train window view at dusk — placeholder photo 10',
    caption: 'Window seat dusk',
    crop: 'square',
    dateLabel: 'Jun 2026',
    location: 'In transit',
    placeholderTone: 'mocha',
    placeholderNote: 'Square 1:1 · Slot 10',
  },
  {
    id: 'archive-11',
    src: '', // e.g. '/media/archive/photo-11.jpg'
    alt: 'Handwritten notes and polaroids — placeholder photo 11',
    caption: 'Desk keepsakes',
    crop: 'landscape',
    dateLabel: 'Aug 2026',
    location: 'Desk',
    placeholderTone: 'rose',
    placeholderNote: 'Landscape 4:3 · Slot 11',
  },
  {
    id: 'archive-12',
    src: '', // e.g. '/media/archive/photo-12.jpg'
    alt: 'Evening walk under warm streetlamps — placeholder photo 12',
    caption: 'Late walk home',
    crop: 'portrait',
    dateLabel: 'Nov 2026',
    location: 'Main street',
    placeholderTone: 'sepia',
    placeholderNote: 'Portrait 3:4 · Slot 12',
  },
];

const carriedArchivePhoto =
  ARCHIVE_PHOTOS.find((p) => p.carryToJanuary) ?? ARCHIVE_PHOTOS[0];

/**
 * 2. MEMORY BOOK — TWELVE MONTHS, ONE ME
 * Each month has 2 Polaroid photo slots on the right page + full chapter fields.
 * January's first Polaroid slot automatically carries forward from ARCHIVE_PHOTOS.
 */
export const MEMORY_BOOK_MONTHS: MonthChapter[] = [
  {
    id: 'january',
    index: 0,
    name: 'January',
    shortName: 'Jan',
    subtitle: 'A blank page & slow mornings',
    recap:
      'Add your January summary here — the quiet reset, the first plans scribbled in margins, and the small routines that anchored the start of the year.',
    chapterTitle: 'Chapter I — Beginning Before Ready',
    chapterStory: [
      'Write the fuller story of January here. What did the air feel like? What surprised you in the first few weeks, and what did you promise yourself before the year sped up?',
      'Use this space for specific dates, favorite songs, little victories, or a conversation you still remember word for word.',
    ],
    photos: [
      {
        id: 'jan-01',
        src: carriedArchivePhoto.src,
        alt: carriedArchivePhoto.alt,
        caption: `${carriedArchivePhoto.caption} (carried from Archive)`,
        dateLabel: carriedArchivePhoto.dateLabel,
        placeholderTone: carriedArchivePhoto.placeholderTone,
        placeholderNote: 'Carried from Archive · Slot 01',
        carriedFromArchive: true,
      },
      {
        id: 'jan-02',
        src: '',
        alt: 'January second memory placeholder',
        caption: 'First list of the year',
        dateLabel: 'Jan 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'January · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'jan-gal-01',
        src: '',
        alt: 'January extra gallery frame 1',
        caption: 'Detail worth keeping',
        dateLabel: 'Jan 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'Chapter Gallery · 01',
      },
      {
        id: 'jan-gal-02',
        src: '',
        alt: 'January extra gallery frame 2',
        caption: 'Another angle of the month',
        dateLabel: 'Jan 2026',
        placeholderTone: 'sage',
        placeholderNote: 'Chapter Gallery · 02',
      },
    ],
  },
  {
    id: 'february',
    index: 1,
    name: 'February',
    shortName: 'Feb',
    subtitle: 'Short days, long conversations',
    recap:
      'Add your February recap here — the moments that felt warmer than the weather and the small rituals that kept you steady.',
    chapterTitle: 'Chapter II — In-Between Light',
    chapterStory: [
      'Expand on February here: where you went, who you laughed with, and what quietly shifted behind the scenes.',
      'Add any milestones, books read, or favorite late-night thoughts from the shortest month.',
    ],
    photos: [
      {
        id: 'feb-01',
        src: '',
        alt: 'February first memory placeholder',
        caption: 'Warm light on cold glass',
        dateLabel: 'Feb 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'February · Polaroid 01',
      },
      {
        id: 'feb-02',
        src: '',
        alt: 'February second memory placeholder',
        caption: 'Weekend wander',
        dateLabel: 'Feb 2026',
        placeholderTone: 'rose',
        placeholderNote: 'February · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'feb-gal-01',
        src: '',
        alt: 'February extra gallery frame',
        caption: 'February keepsake',
        dateLabel: 'Feb 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'march',
    index: 2,
    name: 'March',
    shortName: 'Mar',
    subtitle: 'Momentum returning',
    recap:
      'Add your March recap here — the first signs of spring, new energy, and things finally clicking into place.',
    chapterTitle: 'Chapter III — Thaw & Motion',
    chapterStory: [
      'Tell the fuller story of March: what started blooming, what projects or ideas picked up speed, and how you felt stepping into spring.',
    ],
    photos: [
      {
        id: 'mar-01',
        src: '',
        alt: 'March first memory placeholder',
        caption: 'First warm afternoon',
        dateLabel: 'Mar 2026',
        placeholderTone: 'sage',
        placeholderNote: 'March · Polaroid 01',
      },
      {
        id: 'mar-02',
        src: '',
        alt: 'March second memory placeholder',
        caption: 'Notes from the desk',
        dateLabel: 'Mar 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'March · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'mar-gal-01',
        src: '',
        alt: 'March extra gallery frame',
        caption: 'March outtake',
        dateLabel: 'Mar 2026',
        placeholderTone: 'rose',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'april',
    index: 3,
    name: 'April',
    shortName: 'Apr',
    subtitle: 'Soft rain & unexpected detours',
    recap:
      'Add your April recap here — sudden showers, spontaneous plans, and the lessons hidden inside a busy month.',
    chapterTitle: 'Chapter IV — Unplanned Detours',
    chapterStory: [
      'Write about April’s surprises, the moments that didn’t go according to script, and why they ended up mattering.',
    ],
    photos: [
      {
        id: 'apr-01',
        src: '',
        alt: 'April first memory placeholder',
        caption: 'Rain on the windowsill',
        dateLabel: 'Apr 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'April · Polaroid 01',
      },
      {
        id: 'apr-02',
        src: '',
        alt: 'April second memory placeholder',
        caption: 'Table for two',
        dateLabel: 'Apr 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'April · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'apr-gal-01',
        src: '',
        alt: 'April extra gallery frame',
        caption: 'April snapshot',
        dateLabel: 'Apr 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'may',
    index: 4,
    name: 'May',
    shortName: 'May',
    subtitle: 'Longer evenings, fuller days',
    recap:
      'Add your May recap here — late sunsets, open windows, and the feeling of being right on time.',
    chapterTitle: 'Chapter V — Golden Evenings',
    chapterStory: [
      'Capture May’s highlights here: celebrations, outdoor dinners, and the people who made the month feel bright.',
    ],
    photos: [
      {
        id: 'may-01',
        src: '',
        alt: 'May first memory placeholder',
        caption: '7:45 PM sky',
        dateLabel: 'May 2026',
        placeholderTone: 'rose',
        placeholderNote: 'May · Polaroid 01',
      },
      {
        id: 'may-02',
        src: '',
        alt: 'May second memory placeholder',
        caption: 'Saturday market blooms',
        dateLabel: 'May 2026',
        placeholderTone: 'sage',
        placeholderNote: 'May · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'may-gal-01',
        src: '',
        alt: 'May extra gallery frame',
        caption: 'May film frame',
        dateLabel: 'May 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'june',
    index: 5,
    name: 'June',
    shortName: 'Jun',
    subtitle: 'Halfway mark & bright skies',
    recap:
      'Add your June recap here — crossing the midpoint of 2026, what you’d already outgrown, and what felt worth celebrating.',
    chapterTitle: 'Chapter VI — Midyear Sunlight',
    chapterStory: [
      'Reflect on the halfway point of 2026: trips, milestones, or a quiet afternoon that felt like summer distilled.',
    ],
    photos: [
      {
        id: 'jun-01',
        src: '',
        alt: 'June first memory placeholder',
        caption: 'First real summer day',
        dateLabel: 'Jun 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'June · Polaroid 01',
      },
      {
        id: 'jun-02',
        src: '',
        alt: 'June second memory placeholder',
        caption: 'Halfway check-in',
        dateLabel: 'Jun 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'June · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'jun-gal-01',
        src: '',
        alt: 'June extra gallery frame',
        caption: 'June postcard',
        dateLabel: 'Jun 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'july',
    index: 6,
    name: 'July',
    shortName: 'Jul',
    subtitle: 'Salt air, heat & laughter',
    recap:
      'Add your July recap here — the peak of summer, unhurried weekends, and memories that still feel sunlit.',
    chapterTitle: 'Chapter VII — High Summer',
    chapterStory: [
      'Write the story of July here — where you traveled, what kept you laughing, and the soundtrack of the month.',
    ],
    photos: [
      {
        id: 'jul-01',
        src: '',
        alt: 'July first memory placeholder',
        caption: 'Salt & sunlight',
        dateLabel: 'Jul 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'July · Polaroid 01',
      },
      {
        id: 'jul-02',
        src: '',
        alt: 'July second memory placeholder',
        caption: 'Late night ice cream',
        dateLabel: 'Jul 2026',
        placeholderTone: 'rose',
        placeholderNote: 'July · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'jul-gal-01',
        src: '',
        alt: 'July extra gallery frame',
        caption: 'July keepsake',
        dateLabel: 'Jul 2026',
        placeholderTone: 'sage',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'august',
    index: 7,
    name: 'August',
    shortName: 'Aug',
    subtitle: 'Late summer stillness',
    recap:
      'Add your August recap here — the bittersweet hum of late summer and quiet preparation for what came next.',
    chapterTitle: 'Chapter VIII — Amber Afternoons',
    chapterStory: [
      'Describe August in full: slow afternoons, big decisions, or the small moments before the pace changed again.',
    ],
    photos: [
      {
        id: 'aug-01',
        src: '',
        alt: 'August first memory placeholder',
        caption: 'Late afternoon shadows',
        dateLabel: 'Aug 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'August · Polaroid 01',
      },
      {
        id: 'aug-02',
        src: '',
        alt: 'August second memory placeholder',
        caption: 'End-of-summer drive',
        dateLabel: 'Aug 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'August · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'aug-gal-01',
        src: '',
        alt: 'August extra gallery frame',
        caption: 'August note',
        dateLabel: 'Aug 2026',
        placeholderTone: 'rose',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'september',
    index: 8,
    name: 'September',
    shortName: 'Sep',
    subtitle: 'Crisp air & new focus',
    recap:
      'Add your September recap here — fresh notebooks, sharper focus, and the turning of the season.',
    chapterTitle: 'Chapter IX — Turning the Page',
    chapterStory: [
      'Write about September: what felt like a second new year, what you built or learned, and how your days settled into rhythm.',
    ],
    photos: [
      {
        id: 'sep-01',
        src: '',
        alt: 'September first memory placeholder',
        caption: 'First crisp morning',
        dateLabel: 'Sep 2026',
        placeholderTone: 'sage',
        placeholderNote: 'September · Polaroid 01',
      },
      {
        id: 'sep-02',
        src: '',
        alt: 'September second memory placeholder',
        caption: 'Desk lamp & late drafts',
        dateLabel: 'Sep 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'September · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'sep-gal-01',
        src: '',
        alt: 'September extra gallery frame',
        caption: 'September snapshot',
        dateLabel: 'Sep 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'october',
    index: 9,
    name: 'October',
    shortName: 'Oct',
    subtitle: 'Warm tones & quiet gratitude',
    recap:
      'Add your October recap here — autumn walks, cozy sweaters, and the moments that felt grounding.',
    chapterTitle: 'Chapter X — Russet & Rose',
    chapterStory: [
      'Tell October’s story here: the traditions, the people you gathered with, and the quiet clarity that arrived with autumn.',
    ],
    photos: [
      {
        id: 'oct-01',
        src: '',
        alt: 'October first memory placeholder',
        caption: 'Leaves along the path',
        dateLabel: 'Oct 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'October · Polaroid 01',
      },
      {
        id: 'oct-02',
        src: '',
        alt: 'October second memory placeholder',
        caption: 'Warm mug, cold hands',
        dateLabel: 'Oct 2026',
        placeholderTone: 'rose',
        placeholderNote: 'October · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'oct-gal-01',
        src: '',
        alt: 'October extra gallery frame',
        caption: 'October frame',
        dateLabel: 'Oct 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'november',
    index: 10,
    name: 'November',
    shortName: 'Nov',
    subtitle: 'Slowing down to take stock',
    recap:
      'Add your November recap here — early dusk, honest reflections, and holding close what mattered most.',
    chapterTitle: 'Chapter XI — Gathering In',
    chapterStory: [
      'Write November’s chapter here: what you were grateful for, what challenged you, and how you softened into the end of the year.',
    ],
    photos: [
      {
        id: 'nov-01',
        src: '',
        alt: 'November first memory placeholder',
        caption: 'Dusk at 5 PM',
        dateLabel: 'Nov 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'November · Polaroid 01',
      },
      {
        id: 'nov-02',
        src: '',
        alt: 'November second memory placeholder',
        caption: 'Around the table',
        dateLabel: 'Nov 2026',
        placeholderTone: 'sepia',
        placeholderNote: 'November · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'nov-gal-01',
        src: '',
        alt: 'November extra gallery frame',
        caption: 'November keepsake',
        dateLabel: 'Nov 2026',
        placeholderTone: 'sage',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
  {
    id: 'december',
    index: 11,
    name: 'December',
    shortName: 'Dec',
    subtitle: 'Closing the archive with grace',
    recap:
      'Add your December recap here — looking back at all twelve chapters, forgiving the messy parts, and feeling ready for 2027.',
    chapterTitle: 'Chapter XII — Everything Held',
    chapterStory: [
      'Write the final chapter of 2026 here. What are you leaving behind, and what are you carrying gently into the new year?',
    ],
    photos: [
      {
        id: 'dec-01',
        src: '',
        alt: 'December first memory placeholder',
        caption: 'String lights & quiet',
        dateLabel: 'Dec 2026',
        placeholderTone: 'rose',
        placeholderNote: 'December · Polaroid 01',
      },
      {
        id: 'dec-02',
        src: '',
        alt: 'December second memory placeholder',
        caption: 'Last page of 2026',
        dateLabel: 'Dec 2026',
        placeholderTone: 'mocha',
        placeholderNote: 'December · Polaroid 02',
      },
    ],
    chapterGallery: [
      {
        id: 'dec-gal-01',
        src: '',
        alt: 'December extra gallery frame',
        caption: 'December finale',
        dateLabel: 'Dec 2026',
        placeholderTone: 'ivory',
        placeholderNote: 'Chapter Gallery · 01',
      },
    ],
  },
];

/**
 * 3. THE FILM — 16 REPLACEABLE VIDEO SLOTS
 * Videos loop continuously in the 3D rotating carousel. Adding `videoSrc` enables playback.
 */
export const FILM_CLIPS: FilmClipSlot[] = [
  {
    id: 'film-01',
    title: 'Scene 01',
    caption: 'The scene I’d replay',
    durationLabel: '0:18',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 01',
    videoSrc: '',
    placeholderTone: 'rose',
    sceneNote: 'Add clip-01.mp4',
  },
  {
    id: 'film-02',
    title: 'Scene 02',
    caption: 'The plot twist I didn’t see coming',
    durationLabel: '0:24',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 02',
    videoSrc: '',
    placeholderTone: 'sepia',
    sceneNote: 'Add clip-02.mp4',
  },
  {
    id: 'film-03',
    title: 'Scene 03',
    caption: 'The quiet montage between big days',
    durationLabel: '0:15',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 03',
    videoSrc: '',
    placeholderTone: 'ivory',
    sceneNote: 'Add clip-03.mp4',
  },
  {
    id: 'film-04',
    title: 'Scene 04',
    caption: 'Laughing until we forgot to record',
    durationLabel: '0:21',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 04',
    videoSrc: '',
    placeholderTone: 'mocha',
    sceneNote: 'Add clip-04.mp4',
  },
  {
    id: 'film-05',
    title: 'Scene 05',
    caption: 'A window seat & golden hour',
    durationLabel: '0:14',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 05',
    videoSrc: '',
    placeholderTone: 'rose',
    sceneNote: 'Add clip-05.mp4',
  },
  {
    id: 'film-06',
    title: 'Scene 06',
    caption: 'Rain on the windshield',
    durationLabel: '0:19',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 06',
    videoSrc: '',
    placeholderTone: 'sepia',
    sceneNote: 'Add clip-06.mp4',
  },
  {
    id: 'film-07',
    title: 'Scene 07',
    caption: 'Late night kitchen talks',
    durationLabel: '0:22',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 07',
    videoSrc: '',
    placeholderTone: 'ivory',
    sceneNote: 'Add clip-07.mp4',
  },
  {
    id: 'film-08',
    title: 'Scene 08',
    caption: 'Morning coffee before the rush',
    durationLabel: '0:12',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 08',
    videoSrc: '',
    placeholderTone: 'mocha',
    sceneNote: 'Add clip-08.mp4',
  },
  {
    id: 'film-09',
    title: 'Scene 09',
    caption: 'Sunlit walk through the park',
    durationLabel: '0:17',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 09',
    videoSrc: '',
    placeholderTone: 'rose',
    sceneNote: 'Add clip-09.mp4',
  },
  {
    id: 'film-10',
    title: 'Scene 10',
    caption: 'Music too loud in the car',
    durationLabel: '0:26',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 10',
    videoSrc: '',
    placeholderTone: 'sepia',
    sceneNote: 'Add clip-10.mp4',
  },
  {
    id: 'film-11',
    title: 'Scene 11',
    caption: 'First warm breeze of spring',
    durationLabel: '0:16',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 11',
    videoSrc: '',
    placeholderTone: 'ivory',
    sceneNote: 'Add clip-11.mp4',
  },
  {
    id: 'film-12',
    title: 'Scene 12',
    caption: 'City lights after midnight',
    durationLabel: '0:20',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 12',
    videoSrc: '',
    placeholderTone: 'mocha',
    sceneNote: 'Add clip-12.mp4',
  },
  {
    id: 'film-13',
    title: 'Scene 13',
    caption: 'Weekend getaway detour',
    durationLabel: '0:23',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 13',
    videoSrc: '',
    placeholderTone: 'rose',
    sceneNote: 'Add clip-13.mp4',
  },
  {
    id: 'film-14',
    title: 'Scene 14',
    caption: 'Quiet pages & afternoon tea',
    durationLabel: '0:13',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 14',
    videoSrc: '',
    placeholderTone: 'sepia',
    sceneNote: 'Add clip-14.mp4',
  },
  {
    id: 'film-15',
    title: 'Scene 15',
    caption: 'Golden October leaves',
    durationLabel: '0:18',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 15',
    videoSrc: '',
    placeholderTone: 'ivory',
    sceneNote: 'Add clip-15.mp4',
  },
  {
    id: 'film-16',
    title: 'Scene 16',
    caption: 'Roll credits on 2026',
    durationLabel: '0:29',
    posterSrc: '',
    posterAlt: 'Poster frame for Scene 16',
    videoSrc: '',
    placeholderTone: 'mocha',
    sceneNote: 'Add clip-16.mp4',
  },
];

/**
 * 4. THE LETTER — A LETTER TO JANUARY ME
 */
export const LETTER_CONTENT: LetterContent = {
  addressedTo: 'To January me,',
  dateLabel: 'December 31, 2026',
  salutation: 'Dear January Sathvika,',
  paragraphs: [
    'If you are reading this at the very start of 2026, take a breath. You do not have to figure out all twelve months in the first week.',
    'There will be days that feel louder and heavier than you expected, and quiet afternoons that turn out to be the ones you miss the most. Keep taking photos of the ordinary mornings — they age better than anything else.',
    'When things detour from your neat little plans, trust that you know how to adapt. You will surprise yourself with how steady you become by autumn.',
    'Replace these paragraphs in src/data/archiveContent.ts with your own words to your January self — the things you learned, forgave, and want to remember.',
  ],
  signOff: 'December me',
  closingLine: 'See you in 2027.',
};

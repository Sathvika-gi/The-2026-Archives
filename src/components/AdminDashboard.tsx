import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Camera,
  Film,
  BookOpen,
  Mail,
  Trash2,
  CheckCircle2,
  Upload,
  RotateCcw,
  Lock,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient';

type AdminTab = 'archive' | 'book' | 'film' | 'letter';

interface AdminDashboardProps {
  onGoToSite: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onGoToSite }) => {
  const {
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
    updateLetter,
    resetAllData,
  } = useArchive();

  const [activeTab, setActiveTab] = useState<AdminTab>('archive');
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    isSupabaseConfigured ? 'Synced to Live Cloud' : 'Saved on device'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Supabase Auth state (enforced when live cloud is configured)
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [isAuthenticated, setIsAuthenticated] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setIsAuthenticated(Boolean(data.session));
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setIsAuthenticated(Boolean(session));
      setAuthChecked(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setIsSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsSigningIn(false);
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const runSafeUpload = async (fn: () => Promise<void>, successMsg: string) => {
    setErrorMessage(null);
    try {
      await fn();
      flashStatus(successMsg);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Upload failed. Please try again.'
      );
    }
  };

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage(isSupabaseConfigured ? 'Synced to Live Cloud' : 'Saved on device');
    }, 2200);
  };

  const activeMonth = months[selectedMonthIdx] ?? months[0];

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F7F2E9] text-[#3A2C24] flex items-center justify-center p-4">
        <p className="text-sm text-[#6E5A4F]">Checking studio session…</p>
      </div>
    );
  }

  if (isSupabaseConfigured && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F2E9] text-[#3A2C24] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 shadow-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A66969] font-semibold">
                /admin_newyear
              </p>
              <h1 className="font-serif-editorial text-2xl text-[#3A2C24]">
                2026 Archive Studio
              </h1>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#EFE7D8] flex items-center justify-center text-[#A66969]">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <p className="text-xs text-[#6E5A4F]">
            Sign in with your Supabase admin account to upload photos, videos, and edit text.
          </p>

          <form onSubmit={handleSignIn} className="space-y-3">
            <label className="block">
              <span className="text-xs text-[#6E5A4F]">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6E5A4F]">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
              />
            </label>

            {authError && (
              <p className="text-xs text-[#A66969] bg-[#F1E1DF] px-3 py-2 rounded-lg">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full py-2.5 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-sm font-medium hover:bg-[#523F35] disabled:opacity-60 cursor-pointer"
            >
              {isSigningIn ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <button
            type="button"
            onClick={onGoToSite}
            className="w-full text-center text-xs text-[#6E5A4F] hover:text-[#3A2C24] underline underline-offset-4 cursor-pointer"
          >
            Back to 2026 Archive
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2E9] text-[#3A2C24] pb-20">
      {/* Sticky Mobile-First Admin Header */}
      <header className="sticky top-0 z-40 bg-[#FCF9F2]/95 backdrop-blur-md border-b border-[#3A2C24]/12">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#A66969] font-semibold">
              /admin_newyear
            </p>
            <h1 className="font-serif-editorial text-xl sm:text-2xl text-[#3A2C24] leading-tight">
              2026 Archive Studio
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6E5A4F] bg-[#EFE7D8] px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5D7A58]" aria-hidden="true" />
              {statusMessage}
            </span>

            <button
              type="button"
              onClick={onGoToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-xs sm:text-sm font-medium hover:bg-[#523F35] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Site</span>
            </button>

            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-full border border-[#3A2C24]/15 text-[#6E5A4F] hover:text-[#3A2C24] hover:bg-[#EFE7D8] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile-First Tab Bar */}
        <div className="max-w-4xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'archive' as AdminTab, label: 'Opening Photos', icon: Camera },
            { id: 'book' as AdminTab, label: 'Memory Book', icon: BookOpen },
            { id: 'film' as AdminTab, label: 'The Film', icon: Film },
            { id: 'letter' as AdminTab, label: 'The Letter', icon: Mail },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C88D8D] text-[#FCF9F2]'
                    : 'bg-[#EFE7D8] text-[#5C493E] hover:bg-[#E5DAC6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl bg-[#F1E1DF] border border-[#A66969]/30 px-4 py-3 text-xs sm:text-sm text-[#7D4444]"
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {errorMessage}
            </span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Mobile save status pill */}
        <div className="sm:hidden flex items-center justify-between text-xs text-[#6E5A4F] bg-[#FCF9F2] border border-[#3A2C24]/10 rounded-xl px-3.5 py-2.5">
          <span>Photos &amp; videos save directly on this device.</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#5D7A58] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            {statusMessage}
          </span>
        </div>

        {/* ==================== TAB 1: OPENING PHOTOS (12 SLOTS) ==================== */}
        {activeTab === 'archive' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#3A2C24]">
                Opening Section Text &amp; Photos (12 Slots)
              </h2>
              <p className="text-xs sm:text-sm text-[#6E5A4F] mt-1">
                Edit the hero text or tap any slot to upload directly from your phone camera roll. Slot 1 carries forward to January.
              </p>
            </div>

            {/* Opening Section Text Fields */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                Opening Section Text
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Top Label</span>
                  <input
                    type="text"
                    value={sectionTexts.archiveKicker}
                    onChange={(e) => {
                      updateSectionTexts({ archiveKicker: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Subtitle</span>
                  <input
                    type="text"
                    value={sectionTexts.archiveSubtitle}
                    onChange={(e) => {
                      updateSectionTexts({ archiveSubtitle: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Button Label</span>
                  <input
                    type="text"
                    value={sectionTexts.archiveCta}
                    onChange={(e) => {
                      updateSectionTexts({ archiveCta: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {archivePhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                      Slot {String(idx + 1).padStart(2, '0')} · {photo.crop}
                      {photo.carryToJanuary ? ' · Carried to Jan' : ''}
                    </span>

                    {photo.src && (
                      <button
                        type="button"
                        onClick={async () => {
                          await clearArchivePhotoFile(photo.id);
                          flashStatus('Photo removed');
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#A66969] hover:text-[#7D4444] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Preview + File Picker */}
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-24 rounded-lg overflow-hidden bg-[#EFE7D8] border border-[#3A2C24]/10 shrink-0 flex items-center justify-center">
                      {photo.src ? (
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="w-5 h-5 text-[#6E5A4F]/50" />
                      )}
                    </div>

                    <label className="flex-1 flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#3A2C24] text-[#FCF9F2] text-xs sm:text-sm font-medium cursor-pointer hover:bg-[#523F35] active:scale-[0.99] transition-all">
                      <Upload className="w-4 h-4 text-[#E7C2BF]" aria-hidden="true" />
                      <span>{photo.src ? 'Replace Photo' : 'Add Photo from Phone'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          await runSafeUpload(
                            () => uploadArchivePhotoFile(photo.id, file),
                            'Photo saved'
                          );
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[11px] text-[#6E5A4F]">Caption</span>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => {
                          updateArchivePhoto(photo.id, { caption: e.target.value });
                          flashStatus('Saved');
                        }}
                        className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24] focus:outline-none focus:border-[#A66969]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#6E5A4F]">Date label</span>
                      <input
                        type="text"
                        value={photo.dateLabel}
                        onChange={(e) => {
                          updateArchivePhoto(photo.id, { dateLabel: e.target.value });
                          flashStatus('Saved');
                        }}
                        className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24] focus:outline-none focus:border-[#A66969]"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== TAB 2: MEMORY BOOK (12 MONTHS) ==================== */}
        {activeTab === 'book' && (
          <section className="space-y-5">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#3A2C24]">
                Memory Book · {activeMonth.name} 2026
              </h2>
              <p className="text-xs sm:text-sm text-[#6E5A4F] mt-1">
                Edit the Memory Book headings and pick a month below to update its monthly highlights, chapter story, and photos.
              </p>
            </div>

            {/* Memory Book Section Headings */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                Memory Book Headings
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Section Label</span>
                  <input
                    type="text"
                    value={sectionTexts.bookKicker}
                    onChange={(e) => {
                      updateSectionTexts({ bookKicker: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Heading</span>
                  <input
                    type="text"
                    value={sectionTexts.bookHeading}
                    onChange={(e) => {
                      updateSectionTexts({ bookHeading: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Closed Book Hint</span>
                  <input
                    type="text"
                    value={sectionTexts.bookClosedHint}
                    onChange={(e) => {
                      updateSectionTexts({ bookClosedHint: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Open Book Hint</span>
                  <input
                    type="text"
                    value={sectionTexts.bookOpenHint}
                    onChange={(e) => {
                      updateSectionTexts({ bookOpenHint: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>
            </div>

            {/* Month Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
              {months.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMonthIdx(idx)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium shrink-0 cursor-pointer transition-colors ${
                    idx === selectedMonthIdx
                      ? 'bg-[#3A2C24] text-[#FCF9F2]'
                      : 'bg-[#FCF9F2] text-[#6E5A4F] border border-[#3A2C24]/12'
                  }`}
                >
                  {m.shortName}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Month Subtitle</span>
                  <input
                    type="text"
                    value={activeMonth.subtitle}
                    onChange={(e) => {
                      updateMonth(activeMonth.id, { subtitle: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Chapter Title</span>
                  <input
                    type="text"
                    value={activeMonth.chapterTitle}
                    onChange={(e) => {
                      updateMonth(activeMonth.id, { chapterTitle: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[#6E5A4F]">Monthly Highlights (Left Page)</span>
                <textarea
                  rows={3}
                  value={activeMonth.recap}
                  onChange={(e) => {
                    updateMonth(activeMonth.id, { recap: e.target.value });
                    flashStatus('Saved');
                  }}
                  className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#6E5A4F]">
                  Full Chapter Story (separate paragraphs with a blank line)
                </span>
                <textarea
                  rows={5}
                  value={activeMonth.chapterStory.join('\n\n')}
                  onChange={(e) => {
                    const paras = e.target.value
                      .split(/\n\s*\n/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    updateMonth(activeMonth.id, {
                      chapterStory: paras.length ? paras : [''],
                    });
                    flashStatus('Saved');
                  }}
                  className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
                />
              </label>

              {/* Month Polaroids + Unlimited Chapter Thread Gallery */}
              <div className="pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xs uppercase tracking-[0.18em] text-[#A66969] font-semibold">
                    {activeMonth.name} Photos ({activeMonth.photos.length + activeMonth.chapterGallery.length})
                  </h3>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3A2C24] text-[#FCF9F2] text-xs font-medium cursor-pointer hover:bg-[#523F35]">
                    <Upload className="w-3.5 h-3.5 text-[#E7C2BF]" />
                    <span>+ Add Photo to Thread</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files ?? []);
                        for (const file of files) {
                          await addMonthGalleryPhoto(activeMonth.id, file);
                        }
                        flashStatus('Added to thread');
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[...activeMonth.photos, ...activeMonth.chapterGallery].map(
                    (photo, pIdx) => {
                      const isCarried = Boolean(photo.carriedFromArchive);
                      return (
                        <div
                          key={photo.id}
                          className="rounded-xl bg-[#F7F2E9] border border-[#3A2C24]/10 p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium text-[#6E5A4F]">
                              {pIdx < 2
                                ? `Right-Page Polaroid ${pIdx + 1}`
                                : `Chapter Gallery ${pIdx - 1}`}
                              {isCarried ? ' (from Opening Slot 1)' : ''}
                            </span>

                            {!isCarried && (photo.src || pIdx >= 2) && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (pIdx >= 2) {
                                    await removeMonthGalleryPhoto(activeMonth.id, photo.id);
                                  } else {
                                    await clearMonthPhotoFile(activeMonth.id, photo.id);
                                  }
                                  flashStatus('Photo removed');
                                }}
                                className="text-xs text-[#A66969] cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#EFE7D8] shrink-0 flex items-center justify-center">
                              {photo.src ? (
                                <img
                                  src={photo.src}
                                  alt={photo.alt}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Camera className="w-4 h-4 text-[#6E5A4F]/50" />
                              )}
                            </div>

                            {isCarried ? (
                              <p className="text-xs text-[#6E5A4F]">
                                Synced automatically from Opening Photo Slot 01.
                              </p>
                            ) : (
                              <label className="flex-1 flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#3A2C24] text-[#FCF9F2] text-xs font-medium cursor-pointer">
                                <Upload className="w-3.5 h-3.5 text-[#E7C2BF]" />
                                <span>{photo.src ? 'Replace' : 'Add Photo'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="sr-only"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    await runSafeUpload(
                                      () => uploadMonthPhotoFile(activeMonth.id, photo.id, file),
                                      'Photo saved'
                                    );
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                            )}
                          </div>

                          {!isCarried && (
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) => {
                                updateMonthPhotoMeta(activeMonth.id, photo.id, {
                                  caption: e.target.value,
                                });
                                flashStatus('Saved');
                              }}
                              placeholder="Photo caption"
                              className="w-full rounded-lg border border-[#3A2C24]/15 bg-[#FCF9F2] px-2.5 py-1.5 text-xs text-[#3A2C24]"
                            />
                          )}
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB 3: THE FILM (6 VIDEO SLOTS) ==================== */}
        {activeTab === 'film' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#3A2C24]">
                The Film Carousel ({filmClips.length} Video Slots)
              </h2>
              <p className="text-xs sm:text-sm text-[#6E5A4F] mt-1">
                Edit the film section text, switch between horizontal or vertical frames, or upload clips (.mp4 / .mov) from your phone.
              </p>
            </div>

            {/* Film Section Text & Layout Toggle */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                  Film Section Text &amp; Frame Layout
                </p>

                {/* Horizontal / Vertical Frame Toggle */}
                <div
                  role="group"
                  aria-label="Carousel frame orientation"
                  className="inline-flex rounded-full bg-[#EFE7D8] p-1 border border-[#3A2C24]/10"
                >
                  <button
                    type="button"
                    onClick={() => {
                      updateSectionTexts({ filmLayout: 'horizontal' });
                      flashStatus('Horizontal layout');
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      sectionTexts.filmLayout === 'horizontal'
                        ? 'bg-[#3A2C24] text-[#FCF9F2]'
                        : 'text-[#6E5A4F]'
                    }`}
                  >
                    Horizontal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSectionTexts({ filmLayout: 'vertical' });
                      flashStatus('Vertical layout');
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      sectionTexts.filmLayout === 'vertical'
                        ? 'bg-[#3A2C24] text-[#FCF9F2]'
                        : 'text-[#6E5A4F]'
                    }`}
                  >
                    Vertical
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Section Label</span>
                  <input
                    type="text"
                    value={sectionTexts.filmKicker}
                    onChange={(e) => {
                      updateSectionTexts({ filmKicker: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Heading</span>
                  <input
                    type="text"
                    value={sectionTexts.filmHeading}
                    onChange={(e) => {
                      updateSectionTexts({ filmHeading: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs text-[#6E5A4F]">Intro Line</span>
                <input
                  type="text"
                  value={sectionTexts.filmIntro}
                  onChange={(e) => {
                    updateSectionTexts({ filmIntro: e.target.value });
                    flashStatus('Saved');
                  }}
                  className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filmClips.map((clip, idx) => (
                <div
                  key={clip.id}
                  className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                      Reel {String(idx + 1).padStart(2, '0')}
                    </span>
                    {clip.videoSrc && (
                      <button
                        type="button"
                        onClick={async () => {
                          await clearFilmVideoFile(clip.id);
                          flashStatus('Video removed');
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#A66969] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Video Preview */}
                  <div className="aspect-[9/12] max-h-56 w-full rounded-xl overflow-hidden bg-[#1D1612] flex items-center justify-center">
                    {clip.videoSrc ? (
                      <video
                        src={clip.videoSrc}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4 text-[#FCF9F2]/60 text-xs">
                        <Film className="w-6 h-6 mx-auto mb-1.5 opacity-60" />
                        No video uploaded yet
                      </div>
                    )}
                  </div>

                  <label className="w-full flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#3A2C24] text-[#FCF9F2] text-xs sm:text-sm font-medium cursor-pointer hover:bg-[#523F35]">
                    <Upload className="w-4 h-4 text-[#E7C2BF]" />
                    <span>{clip.videoSrc ? 'Replace Video' : 'Upload Video from Phone'}</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        await runSafeUpload(
                          () => uploadFilmVideoFile(clip.id, file),
                          'Video saved'
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11px] text-[#6E5A4F]">Modal Caption</span>
                    <input
                      type="text"
                      value={clip.caption}
                      onChange={(e) => {
                        updateFilmClip(clip.id, { caption: e.target.value });
                        flashStatus('Saved');
                      }}
                      className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm text-[#3A2C24]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==================== TAB 4: THE LETTER ==================== */}
        {activeTab === 'letter' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-serif-editorial text-2xl text-[#3A2C24]">
                A Letter to January Me
              </h2>
              <p className="text-xs sm:text-sm text-[#6E5A4F] mt-1">
                Personalize the letter headings, body, and sign-off.
              </p>
            </div>

            {/* Letter Section Headings */}
            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#A66969]">
                Letter Section Headings
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Section Label</span>
                  <input
                    type="text"
                    value={sectionTexts.letterKicker}
                    onChange={(e) => {
                      updateSectionTexts({ letterKicker: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Heading</span>
                  <input
                    type="text"
                    value={sectionTexts.letterHeading}
                    onChange={(e) => {
                      updateSectionTexts({ letterHeading: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FCF9F2] border border-[#3A2C24]/12 p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Envelope Label</span>
                  <input
                    type="text"
                    value={letter.addressedTo}
                    onChange={(e) => {
                      updateLetter({ addressedTo: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Date</span>
                  <input
                    type="text"
                    value={letter.dateLabel}
                    onChange={(e) => {
                      updateLetter({ dateLabel: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[#6E5A4F]">Salutation</span>
                <input
                  type="text"
                  value={letter.salutation}
                  onChange={(e) => {
                    updateLetter({ salutation: e.target.value });
                    flashStatus('Saved');
                  }}
                  className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#6E5A4F]">
                  Letter Paragraphs (separate with a blank line)
                </span>
                <textarea
                  rows={8}
                  value={letter.paragraphs.join('\n\n')}
                  onChange={(e) => {
                    const paras = e.target.value
                      .split(/\n\s*\n/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    updateLetter({ paragraphs: paras.length ? paras : [''] });
                    flashStatus('Saved');
                  }}
                  className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm leading-relaxed"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Sign-off</span>
                  <input
                    type="text"
                    value={letter.signOff}
                    onChange={(e) => {
                      updateLetter({ signOff: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs text-[#6E5A4F]">Closing Line</span>
                  <input
                    type="text"
                    value={letter.closingLine}
                    onChange={(e) => {
                      updateLetter({ closingLine: e.target.value });
                      flashStatus('Saved');
                    }}
                    className="mt-1 w-full rounded-lg border border-[#3A2C24]/15 bg-[#F7F2E9] px-3 py-2 text-sm"
                  />
                </label>
              </div>
            </div>
          </section>
        )}

        {/* Reset Footer */}
        <div className="pt-6 border-t border-[#3A2C24]/10 flex flex-wrap items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-[#6E5A4F] hover:text-[#A66969] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset all uploads &amp; edits to defaults</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#A66969] font-medium">
                Clear all device uploads?
              </span>
              <button
                type="button"
                onClick={async () => {
                  await resetAllData();
                  setConfirmReset(false);
                  flashStatus('Reset to defaults');
                }}
                className="px-3 py-1.5 rounded-full bg-[#A66969] text-[#FCF9F2] text-xs font-medium cursor-pointer"
              >
                Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-full border border-[#3A2C24]/20 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

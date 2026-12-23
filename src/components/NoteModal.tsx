import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Link2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { TechnicalNote } from '../data/portfolio';

interface NoteModalProps {
  note: TechnicalNote | null;
  allNotes: TechnicalNote[];
  onClose: () => void;
  onSelectNote: (note: TechnicalNote) => void;
  onOpenRelatedProject?: (projectId: string) => void;
}

export function NoteModal({
  note,
  allNotes,
  onClose,
  onSelectNote,
  onOpenRelatedProject,
}: NoteModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  const currentIndex = note ? allNotes.findIndex((item) => item.id === note.id) : -1;
  const prevNote =
    currentIndex >= 0 ? allNotes[(currentIndex - 1 + allNotes.length) % allNotes.length] : null;
  const nextNote =
    currentIndex >= 0 ? allNotes[(currentIndex + 1) % allNotes.length] : null;

  useEffect(() => {
    if (!note) return;
    setReadProgress(0);
    setLinkCopied(false);
    if (articleRef.current) {
      articleRef.current.scrollTop = 0;
    }
  }, [note]);

  useEffect(() => {
    if (!note) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [note, onClose]);

  if (!note) return null;

  const handleScroll = () => {
    const el = articleRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setReadProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1);
  };

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 md:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-modal-title"
        className="animate-modal-enter relative flex max-h-[88vh] w-full max-w-[780px] flex-col overflow-hidden border border-ink bg-surface"
      >
        <div className="relative flex items-start justify-between gap-4 border-b border-ink bg-paper px-6 py-5 md:px-8">
          <div className="min-w-0">
            <p className="font-mono-label text-xs text-vermilion">
              Note {note.index} · {note.topic} · {note.readTime}
            </p>
            <h2
              id="note-modal-title"
              className="mt-1.5 font-display text-2xl font-black leading-tight tracking-[-0.025em] text-ink [text-wrap:balance]"
            >
              {note.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyDeepLink}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 border border-rule bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink transition-colors whitespace-nowrap shrink-0"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={`Close note ${note.title}`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-ink bg-surface text-ink hover:bg-ink hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-vermilion transition-transform duration-100"
            style={{ transform: `scaleX(${readProgress})` }}
          />
        </div>

        <article
          ref={articleRef}
          onScroll={handleScroll}
          className="overflow-y-auto px-6 py-8 md:px-8 md:py-10"
        >
          <p className="font-display text-lg font-medium leading-[1.55] text-ink">
            {note.excerpt}
          </p>

          <div className="mt-8 space-y-7 border-t border-rule pt-7">
            {note.sections.map((section, idx) => (
              <section key={section.heading}>
                <p className="font-mono-label text-[11px] text-vermilion">
                  0{idx + 1}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-ink">
                  {section.heading}
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-[15px] leading-[1.75] text-graphite">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {note.relatedProjectId && onOpenRelatedProject && (
            <div className="mt-10 border-t border-ink pt-6">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRelatedProject(note.relatedProjectId!);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
              >
                <span>Open related case study</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </article>

        {prevNote && nextNote && allNotes.length > 1 && (
          <div className="flex items-center justify-between gap-4 border-t border-ink bg-paper px-6 py-4 md:px-8">
            <button
              type="button"
              onClick={() => onSelectNote(prevNote)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[140px] truncate sm:max-w-[220px]">{prevNote.title}</span>
            </button>
            <span className="hidden font-mono-label text-[11px] text-graphite sm:inline">
              {currentIndex + 1} / {allNotes.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectNote(nextNote)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
            >
              <span className="max-w-[140px] truncate sm:max-w-[220px]">{nextNote.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

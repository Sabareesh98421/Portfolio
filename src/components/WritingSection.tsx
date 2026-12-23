import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import {
  HERO_MEDIA,
  NOTE_TOPICS,
  TECHNICAL_NOTES,
  type TechnicalNote,
} from '../data/portfolio';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { handleTabListKeyDown } from '../utils/keyboard';
import { filterNotesByTopic } from '../utils/portfolio';

interface WritingSectionProps {
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  onOpenNote: (note: TechnicalNote) => void;
}

export function WritingSection({
  selectedTopic,
  onSelectTopic,
  onOpenNote,
}: WritingSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const visibleNotes = filterNotesByTopic(TECHNICAL_NOTES, selectedTopic);
  const [featuredNote, ...restNotes] = visibleNotes;
  const { ref, visible } = useRevealOnScroll<HTMLElement>();

  return (
    <section
      id="writing"
      ref={ref}
      aria-labelledby="writing-heading"
      className="bg-surface py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <div
          className="reveal-block flex flex-col gap-6 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
          data-visible={visible}
        >
          <div className="flex items-start gap-6">
            <span
              aria-hidden="true"
              className="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block"
            >
              05
            </span>
            <div>
              <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
                05. Technical Explorations &amp; Writing
              </p>
              <h2
                id="writing-heading"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
              >
                Technical notes.
              </h2>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter essays by topic"
            className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap lg:shrink-0"
            onKeyDown={(event) =>
              handleTabListKeyDown(event, NOTE_TOPICS, selectedTopic, onSelectTopic)
            }
          >
            {NOTE_TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectTopic(topic)}
                  className={`min-h-[38px] border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-paper text-graphite hover:border-ink hover:text-ink'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Essay + Architectural Photography Split */}
        {featuredNote && (
          <div className="group mt-12 grid grid-cols-1 gap-10 border-b border-ink pb-12 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <figure className="flex flex-col lg:col-span-5">
              <div className="flex-1 overflow-hidden border border-ink bg-paper">
                {!imageFailed ? (
                  <img
                    src={HERO_MEDIA.architectureForms}
                    alt="High-contrast monochrome architectural photograph of interlocking concrete structural planes"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="editorial-photo h-full min-h-[250px] w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[250px] w-full items-center justify-center bg-paper p-6 text-sm text-graphite">
                    Structural Architecture Study
                  </div>
                )}
              </div>
              <figcaption className="mt-3 flex items-center justify-between gap-2 font-mono-label text-[11px] text-graphite">
                <span>Structural restraint as an engineering principle.</span>
                <span className="shrink-0 text-ink/45">FIG. 02</span>
              </figcaption>
            </figure>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="font-mono-label text-xs uppercase tracking-[0.08em] text-vermilion">
                  Featured Note · {featuredNote.index} · {featuredNote.topic} ·{' '}
                  {featuredNote.readTime}
                </p>
                <h3 className="mt-4 font-display text-[clamp(1.8rem,3.1vw,2.75rem)] font-black leading-[1.05] tracking-[-0.032em] text-ink [text-wrap:balance] transition-colors group-hover:text-vermilion">
                  {featuredNote.title}
                </h3>
                <div className="mt-5 h-[1px] w-12 bg-ink" aria-hidden="true" />
                <p className="mt-5 max-w-[62ch] text-[15.5px] leading-[1.75] text-graphite">
                  {featuredNote.excerpt}
                </p>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => onOpenNote(featuredNote)}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion whitespace-nowrap shrink-0"
                >
                  <span>Read note</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Editorial Index */}
        {restNotes.length > 0 && (
          <div className="divide-y divide-rule border-b border-rule">
            {restNotes.map((note) => (
              <article key={note.id} className="swiss-top-rule">
                <button
                  type="button"
                  onClick={() => onOpenNote(note)}
                  className="group grid w-full grid-cols-1 gap-3 py-8 text-left transition-colors hover:bg-paper/65 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vermilion md:grid-cols-12 md:items-baseline md:gap-8 sm:px-3 sm:-mx-3"
                >
                  <div className="flex items-center gap-3 text-xs text-graphite md:col-span-3">
                    <span className="font-mono-label font-medium text-vermilion">{note.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.topic}</span>
                  </div>

                  <div className="md:col-span-5">
                    <h3 className="font-display text-xl font-extrabold leading-snug tracking-[-0.02em] text-ink group-hover:text-vermilion transition-colors">
                      {note.title}
                    </h3>
                    <p className="mt-2 max-w-[56ch] text-sm leading-[1.62] text-graphite">
                      {note.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between md:col-span-4 md:justify-end md:gap-6">
                    <span className="font-mono-label text-xs text-graphite">{note.readTime}</span>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 text-graphite transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

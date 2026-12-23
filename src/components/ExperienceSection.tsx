import { X } from 'lucide-react';
import { useState } from 'react';
import {
  EXPERIENCE,
  EXPERIENCE_TRACKS,
  type ExperienceEntry,
  type ExperienceTrack,
  PROFILE,
} from '../data/portfolio';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { handleTabListKeyDown } from '../utils/keyboard';
import {
  computeTimelineSpan,
  experienceMatchesSkill,
  filterExperience,
} from '../utils/portfolio';

interface ExperienceSectionProps {
  selectedTrack: ExperienceTrack;
  activeCapability: string | null;
  onSelectTrack: (track: ExperienceTrack) => void;
  onClearCapability: () => void;
}

const TIMELINE_YEARS = ['2022', '2023', '2024', '2025', '2026'];

export function ExperienceSection({
  selectedTrack,
  activeCapability,
  onSelectTrack,
  onClearCapability,
}: ExperienceSectionProps) {
  const trackIds = EXPERIENCE_TRACKS.map((track) => track.id);
  const [hoveredEntry, setHoveredEntry] = useState<ExperienceEntry | null>(null);
  const { ref, visible } = useRevealOnScroll<HTMLElement>();

  const trackFiltered = filterExperience(EXPERIENCE, selectedTrack);
  const visibleEntries = activeCapability
    ? trackFiltered.filter((entry) => experienceMatchesSkill(entry, activeCapability))
    : trackFiltered;

  const hasSkillMatch = activeCapability
    ? EXPERIENCE.some((entry) => experienceMatchesSkill(entry, activeCapability))
    : false;
  const entriesToRender =
    activeCapability && hasSkillMatch ? visibleEntries : trackFiltered;

  const hoveredSpan = hoveredEntry
    ? computeTimelineSpan(hoveredEntry.startYM, hoveredEntry.endYM)
    : null;

  return (
    <section
      id="experience"
      ref={ref}
      aria-labelledby="experience-heading"
      className="border-b border-rule bg-surface py-20 md:py-28"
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
              03
            </span>
            <div>
              <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
                03. Professional Experience
              </p>
              <h2
                id="experience-heading"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
              >
                Engineering &amp; QA.
              </h2>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter experience timeline"
            className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap lg:shrink-0"
            onKeyDown={(event) =>
              handleTabListKeyDown(event, trackIds, selectedTrack, onSelectTrack)
            }
          >
            {EXPERIENCE_TRACKS.map((track) => {
              const active = selectedTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectTrack(track.id)}
                  className={`min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-paper text-graphite hover:border-ink hover:text-ink'
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Proportional Career Arc Strip (2022–2026) with Year Ticks & Interactive Readout */}
        <div className="no-print border-b border-rule py-7">
          <div className="mb-3 flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
            <p className="h-[20px] min-w-0 truncate font-mono-label text-[11px] leading-[20px] text-graphite">
              {hoveredEntry && hoveredSpan ? (
                <>
                  <span className="font-semibold text-ink">{hoveredEntry.role}</span>
                  <span className="hidden lg:inline"> · {hoveredEntry.organization}</span>
                  {' · '}
                  <span className="text-vermilion">
                    {hoveredEntry.period} ({hoveredSpan.durationMonths} mo)
                  </span>
                </>
              ) : (
                'Career arc · Oct 2022 – Present (hover to inspect or click to filter)'
              )}
            </p>
            <p className="h-[20px] shrink-0 whitespace-nowrap font-mono-label text-[11px] leading-[20px] text-graphite">
              {EXPERIENCE.filter((entry) => entry.track !== 'study').length} employment roles ·{' '}
              {EXPERIENCE.filter((entry) => entry.track === 'study').length} technical study entry
            </p>
          </div>

          <div
            className="relative h-10 overflow-hidden border border-ink/80 bg-paper"
            onMouseLeave={() => setHoveredEntry(null)}
          >
            {/* Subtle vertical year gridlines inside the timeline */}
            {[20, 40, 60, 80].map((pct) => (
              <span
                key={pct}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-ink/10"
                style={{ left: `${pct}%` }}
              />
            ))}

            {EXPERIENCE.map((entry) => {
              const span = computeTimelineSpan(entry.startYM, entry.endYM);
              const isHighlighted =
                selectedTrack === entry.track ||
                (activeCapability ? experienceMatchesSkill(entry, activeCapability) : false);
              const isCurrent = entry.endYM === null;
              const isStudy = entry.track === 'study';

              return (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setHoveredEntry(entry)}
                  onFocus={() => setHoveredEntry(entry)}
                  onBlur={() => setHoveredEntry(null)}
                  onClick={() =>
                    onSelectTrack(selectedTrack === entry.track ? 'all' : entry.track)
                  }
                  title={`${entry.role} · ${entry.organization} (${entry.period})`}
                  aria-label={`${entry.role} at ${entry.organization}, ${entry.period}. Filter to ${entry.track} track.`}
                  className={`absolute top-1.5 bottom-1.5 border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-vermilion ${
                    isCurrent
                      ? 'border-vermilion bg-vermilion text-white hover:bg-vermilion-dark'
                      : isHighlighted
                        ? 'border-ink bg-ink text-white'
                        : isStudy
                          ? 'border-dashed border-ink/50 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white'
                          : 'border-ink/45 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white'
                  }`}
                  style={{
                    left: `${span.leftPercent}%`,
                    width: `${span.widthPercent}%`,
                  }}
                >
                  <span className="sr-only">{entry.role}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between font-mono-label text-[11px] text-graphite">
            {TIMELINE_YEARS.map((year) => (
              <span key={year}>{year}</span>
            ))}
          </div>
        </div>

        {/* Active Capability Cross-Filter Banner */}
        {activeCapability && hasSkillMatch && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-paper px-5 py-3 text-sm">
            <p className="text-graphite">
              Showing roles referencing{' '}
              <span className="font-semibold text-ink">{activeCapability}</span>
              <span className="ml-2 font-mono-label text-xs">
                ({entriesToRender.length} of {EXPERIENCE.length})
              </span>
            </p>
            <button
              type="button"
              onClick={onClearCapability}
              className="inline-flex min-h-[34px] items-center gap-1.5 font-semibold text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear filter</span>
            </button>
          </div>
        )}

        {/* Chronological Ledger */}
        {entriesToRender.length === 0 ? (
          <div className="border-b border-rule py-12 text-center">
            <p className="font-display text-lg font-bold text-ink">
              No roles match this track and capability filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectTrack('all');
                onClearCapability();
              }}
              className="mt-4 inline-flex min-h-[40px] items-center bg-ink px-5 py-2 text-xs font-semibold text-white hover:bg-vermilion transition-colors"
            >
              Reset timeline filters
            </button>
          </div>
        ) : (
          <ol className="divide-y divide-rule border-b border-rule">
            {entriesToRender.map((entry) => {
              const skillMatched = activeCapability
                ? experienceMatchesSkill(entry, activeCapability)
                : false;
              const isStudy = entry.track === 'study';
              const span = computeTimelineSpan(entry.startYM, entry.endYM);

              return (
                <li
                  key={entry.id}
                  data-testid={`experience-item-${entry.id}`}
                  onMouseEnter={() => setHoveredEntry(entry)}
                  onMouseLeave={() => setHoveredEntry(null)}
                  className={`swiss-top-rule grid grid-cols-1 gap-4 py-8 transition-colors hover:bg-paper/60 md:grid-cols-12 md:gap-8 md:py-10 sm:px-3 sm:-mx-3 ${
                    skillMatched ? 'bg-paper/80' : ''
                  }`}
                >
                  <div className="md:col-span-3">
                    <p className="font-mono-label text-xs text-graphite">{entry.period}</p>
                    <p className="mt-1 font-mono-label text-[11px] text-ink/55">
                      {span.durationMonths} {span.durationMonths === 1 ? 'month' : 'months'}
                      {isStudy ? ' · Study' : ''}
                    </p>
                    {entry.endYM === null && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono-label text-[11px] font-medium text-vermilion">
                        <span aria-hidden="true" className="h-1.5 w-1.5 bg-vermilion" />
                        <span>Current role</span>
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-4">
                    <h3 className="font-display text-xl font-extrabold leading-tight tracking-[-0.02em] text-ink">
                      {entry.role}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-graphite">{entry.organization}</p>
                  </div>

                  <div className="md:col-span-5">
                    <ul className="space-y-2 text-sm leading-[1.65] text-ink">
                      {entry.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`mt-2 h-1.5 w-1.5 shrink-0 ${isStudy ? 'border border-ink bg-transparent' : 'bg-ink'}`}
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 font-mono-label text-xs text-graphite">
                      {entry.technologies.join(' · ')}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* Education Row */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-ink pt-8 md:grid-cols-12 md:items-baseline md:gap-8">
          <div className="md:col-span-3">
            <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
              Education
            </p>
          </div>
          <div className="md:col-span-4">
            <h3 className="font-display text-lg font-extrabold text-ink">
              {PROFILE.education.degree}
            </h3>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 md:col-span-5">
            <p className="text-sm font-medium text-graphite">{PROFILE.education.institution}</p>
            <span className="font-mono-label text-xs font-medium text-ink">
              {PROFILE.education.year}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

import { DISCIPLINE_RIBBON } from '../data/portfolio';

export function DisciplineRibbon() {
  const repeated = [...DISCIPLINE_RIBBON, ...DISCIPLINE_RIBBON];

  return (
    <div
      aria-label="Engineering disciplines"
      className="discipline-ribbon overflow-hidden border-b border-ink bg-ink py-3 text-paper"
    >
      <div className="discipline-ribbon-track flex items-center gap-8 whitespace-nowrap">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-8 font-mono-label text-xs tracking-wide text-paper/90"
            aria-hidden={idx >= DISCIPLINE_RIBBON.length}
          >
            <span>{label}</span>
            <span className="h-1 w-1 bg-vermilion" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

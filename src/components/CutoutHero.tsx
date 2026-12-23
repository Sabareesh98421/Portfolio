import { ArrowDownRight } from 'lucide-react';
import { type CSSProperties, useState } from 'react';
import { HERO_MEDIA, PROFILE } from '../data/portfolio';
import { shouldInterceptLinkClick } from '../utils/portfolio';

interface CutoutHeroProps {
  onNavigate: (path: string) => void;
}

export function CutoutHero({ onNavigate }: CutoutHeroProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      aria-labelledby="hero-headline"
      className="relative overflow-hidden border-b border-ink bg-paper"
    >
      <div className="paper-grain relative mx-auto max-w-[1360px] px-6 pt-6 md:px-10 md:pt-8 lg:pt-9">
        {/* Subtle Swiss registration crosshairs along top corners */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden font-mono-label text-[11px] text-ink/25 select-none lg:block lg:absolute lg:top-3.5 lg:left-10"
        >
          + 00.01
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none hidden font-mono-label text-[11px] text-ink/25 select-none lg:block lg:absolute lg:top-3.5 lg:right-10"
        >
          BLR / 12.97° N · 77.59° E +
        </span>

        {/* Main Cutout Poster Split — calibrated so Hero + Index Strip frame cleanly inside 1440×900 */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-between pb-2 lg:col-span-7 lg:pb-10">
            <div>
              <p
                className="hero-stagger mb-5 flex flex-col gap-0.5 text-sm font-medium text-graphite sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3"
                style={{ '--hero-delay': '40ms' } as CSSProperties}
              >
                <span className="inline-flex items-center gap-2 font-semibold text-ink">
                  <span aria-hidden="true" className="h-2 w-2 bg-vermilion" />
                  {PROFILE.name}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-ink/35">
                  /
                </span>
                <span>System Design &amp; Application Architecture</span>
              </p>

              <h1
                id="hero-headline"
                className="hero-stagger font-display text-[clamp(2.65rem,6.1vw,5.4rem)] font-black leading-[0.91] tracking-[-0.048em] text-ink [text-wrap:balance]"
                style={{ '--hero-delay': '110ms' } as CSSProperties}
              >
                Build systems.
                <span className="mt-1.5 block text-vermilion">Cut complexity.</span>
              </h1>
            </div>

            <div
              className="hero-stagger mt-7 max-w-xl space-y-4 lg:mt-8"
              style={{ '--hero-delay': '190ms' } as CSSProperties}
            >
              <div className="h-[1px] w-16 bg-ink" aria-hidden="true" />
              <p className="text-base font-medium leading-[1.52] text-ink sm:text-lg md:text-[1.18rem]">
                {PROFILE.supportingStatement}
              </p>
              <p className="text-[14.5px] leading-[1.68] text-graphite sm:text-[15px]">
                {PROFILE.introduction}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-3">
                <a
                  href="/projects"
                  onClick={(event) => {
                    if (shouldInterceptLinkClick(event)) {
                      event.preventDefault();
                      onNavigate('/projects');
                    }
                  }}
                  className="group inline-flex min-h-[46px] items-center gap-2.5 bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion whitespace-nowrap shrink-0"
                >
                  <span>Explore Case Studies</span>
                  <ArrowDownRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
                <a
                  href="/projects/inventory"
                  onClick={(event) => {
                    if (shouldInterceptLinkClick(event)) {
                      event.preventDefault();
                      onNavigate('/projects/inventory');
                    }
                  }}
                  className="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                >
                  13-project inventory
                </a>
                <a
                  href="/contact"
                  onClick={(event) => {
                    if (shouldInterceptLinkClick(event)) {
                      event.preventDefault();
                      onNavigate('/contact');
                    }
                  }}
                  className="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-graphite hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                >
                  Get in touch
                </a>
              </div>
            </div>
          </div>

          {/* Right Cutout Portrait Stage */}
          <div
            className="hero-stagger relative flex flex-col justify-end lg:col-span-5"
            style={{ '--hero-delay': '140ms' } as CSSProperties}
          >
            <div className="group relative mx-auto flex w-full max-w-[430px] flex-col justify-end lg:mx-0 lg:ml-auto">
              {/* Clean floating specimen tag placed well clear of portrait hair */}
              <span
                aria-hidden="true"
                className="pointer-events-none mb-2 self-end font-mono-label text-[10px] tracking-[0.14em] text-graphite/70 uppercase"
              >
                Dossier · 2026
              </span>

              <div className="relative flex w-full flex-col justify-end">
                {/* Bold architectural vermilion monolith backing */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 z-0 h-[78%] w-[68%] bg-vermilion transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-1"
                />
                {/* Crisp solid paper specimen card exposing a bold 28px vermilion band */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-7 bottom-0 z-0 flex h-[84%] w-[68%] flex-col justify-end border-t border-l border-ink/30 bg-paper p-4"
                >
                  <span className="plate-numeral self-start text-[4.25rem] text-ink/[0.06] leading-none">
                    PS
                  </span>
                </div>

                {/* Subtle vertical side label along left edge of stage */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none hidden select-none font-mono-label text-[10px] tracking-[0.18em] text-graphite/70 uppercase sm:block sm:absolute sm:bottom-10 sm:-left-6 sm:origin-bottom-left sm:-rotate-90"
                >
                  TypeScript · Rust · Systems
                </span>

                {!imageError ? (
                  <img
                    src={HERO_MEDIA.portrait}
                    alt="Portrait cutout of Padmanabhan S"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    tabIndex={0}
                    className="cutout-portrait-blend relative z-10 block aspect-[3/4] max-h-[445px] w-full select-none object-contain object-bottom lg:max-h-[460px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label="Monogram portrait fallback for Padmanabhan S"
                    className="relative z-10 flex aspect-[3/4] max-h-[445px] w-full flex-col justify-between border border-ink bg-surface p-8"
                  >
                    <span className="font-mono-label text-xs text-graphite">PORTRAIT</span>
                    <span className="font-display text-7xl font-black tracking-tighter text-ink">
                      PS
                    </span>
                    <span className="text-sm font-medium text-graphite">{PROFILE.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Factual Index Strip (Below Hero Split) */}
      <div className="border-t border-ink bg-surface">
        <dl className="mx-auto grid max-w-[1360px] grid-cols-2 divide-x divide-rule lg:grid-cols-4">
          <div className="px-6 py-4 transition-colors hover:bg-paper/60 md:px-10 md:py-5">
            <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-graphite">
              Location
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{PROFILE.location}</dd>
          </div>
          <div className="px-6 py-4 transition-colors hover:bg-paper/60 md:px-10 md:py-5">
            <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-graphite">
              Core Stack
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">TypeScript &amp; Rust</dd>
          </div>
          <div className="border-t border-rule px-6 py-4 transition-colors hover:bg-paper/60 md:px-10 md:py-5 lg:border-t-0">
            <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-graphite">
              Current Role
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">QA Engineer · Zipydo</dd>
          </div>
          <div className="border-t border-rule px-6 py-4 transition-colors hover:bg-paper/60 md:px-10 md:py-5 lg:border-t-0">
            <dt className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-graphite">
              Project Inventory
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">13 Qualifying · 3 Featured</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

import { shouldInterceptLinkClick } from '../utils/portfolio';

const NAV_ITEMS = [
  { id: 'projects', href: '/projects', label: 'Projects' },
  { id: 'experience', href: '/experience', label: 'Experience' },
  { id: 'capabilities', href: '/capabilities', label: 'Capabilities' },
  { id: 'writing', href: '/writing', label: 'Writing' },
] as const;

interface HeaderProps {
  onNavigate: (path: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);

      const probeY = scrollTop + 180;
      let matched = '';
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        const top = element.offsetTop;
        const bottom = top + element.offsetHeight;
        if (probeY >= top && probeY < bottom) {
          matched = item.id;
          break;
        }
      }
      setActiveSection(matched);
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6 md:px-10">
        <a
          href="/"
          onClick={(event) => {
            if (shouldInterceptLinkClick(event)) {
              event.preventDefault();
              onNavigate('/');
            }
          }}
          className="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
        >
          {PROFILE.shortMark}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  if (shouldInterceptLinkClick(event)) {
                    event.preventDefault();
                    onNavigate(item.href);
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`editorial-link text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion ${
                  isActive ? 'text-vermilion' : 'text-graphite hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(event) => {
              if (shouldInterceptLinkClick(event)) {
                event.preventDefault();
                onNavigate('/contact');
              }
            }}
            className="hidden md:inline-flex items-center justify-center bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
          >
            Contact
          </a>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center border border-rule text-ink hover:border-ink transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Subtle 2px reading progress hairline anchored along header bottom rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-vermilion transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-rule bg-surface px-6 py-5 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    if (shouldInterceptLinkClick(event)) {
                      event.preventDefault();
                      setMenuOpen(false);
                      onNavigate(item.href);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between border-b border-rule/70 py-2 text-base font-medium transition-colors ${
                    isActive ? 'text-vermilion' : 'text-ink hover:text-vermilion'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
            <a
              href="/contact"
              onClick={(event) => {
                if (shouldInterceptLinkClick(event)) {
                  event.preventDefault();
                  setMenuOpen(false);
                  onNavigate('/contact');
                }
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-vermilion transition-colors"
            >
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

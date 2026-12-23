import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Link2,
  Lock,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProjectCaseStudy } from '../data/portfolio';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { ProjectSimulation } from './ProjectSimulation';

interface ProjectModalProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onRequestWalkthrough: (project: ProjectCaseStudy) => void;
}

export function ProjectModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
  onRequestWalkthrough,
}: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('');
  const [linkCopied, setLinkCopied] = useState(false);

  const currentIndex = project ? allProjects.findIndex((item) => item.id === project.id) : -1;
  const prevProject =
    currentIndex >= 0
      ? allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    currentIndex >= 0 ? allProjects[(currentIndex + 1) % allProjects.length] : null;

  useEffect(() => {
    if (!project) return;
    setSelectedNodeId(project.architecture.nodes[0]?.id ?? '');
    setLinkCopied(false);
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (
        event.key === 'ArrowLeft' &&
        prevProject &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        if (event.altKey) onSelectProject(prevProject);
      } else if (
        event.key === 'ArrowRight' &&
        nextProject &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        if (event.altKey) onSelectProject(nextProject);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, prevProject, nextProject, onClose, onSelectProject]);

  if (!project) return null;

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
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
        aria-labelledby="case-study-title"
        className="animate-modal-enter relative flex max-h-[92vh] w-full max-w-[1060px] flex-col overflow-hidden border border-ink bg-surface"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-ink bg-paper px-6 py-5 md:px-8">
          <div className="min-w-0">
            <p className="font-mono-label text-xs text-vermilion">
              Case Study {project.index} · {project.subtitle}
            </p>
            <h2
              id="case-study-title"
              className="mt-1.5 font-display text-2xl font-black tracking-[-0.03em] text-ink md:text-3xl"
            >
              {project.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyDeepLink}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 border border-rule bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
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
              aria-label={`Close ${project.title} case study`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-ink bg-surface text-ink hover:bg-ink hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div ref={bodyRef} className="overflow-y-auto px-6 py-8 md:px-8 md:py-10">
          <p className="font-mono-label text-xs text-graphite">
            {project.technologies.join(' · ')}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-display text-base font-bold text-ink">Problem context</h3>
              <p className="mt-2.5 text-sm leading-[1.7] text-graphite">
                {project.problemContext}
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-ink">Architectural approach</h3>
              <p className="mt-2.5 text-sm leading-[1.7] text-graphite">
                {project.architecturalApproach}
              </p>
            </div>
          </div>

          {/* Interactive Blueprint Diagram */}
          <div className="mt-10 border-t border-rule pt-8">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-display text-lg font-bold text-ink">
                Interactive Architecture Breakdown
              </h3>
              <p className="text-xs text-graphite">{project.architecture.caption}</p>
            </div>
            <ArchitectureDiagram
              project={project}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          </div>

          {/* Project-Specific Execution Simulation Lab */}
          <div className="mt-10">
            <ProjectSimulation
              projectId={project.id}
              onSyncDiagramNode={setSelectedNodeId}
            />
          </div>

          {/* Engineering Work, Invariants & Trade-off */}
          <div className="mt-10 grid grid-cols-1 gap-8 border-t border-rule pt-8 md:grid-cols-12">
            <div className="space-y-8 md:col-span-7">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">Key engineering work</h3>
                <ul className="mt-4 space-y-3 text-sm leading-[1.65] text-ink">
                  {project.keyWork.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-vermilion"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-rule pt-6">
                <h3 className="font-display text-base font-bold text-ink">Core invariants</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-[1.65] text-graphite">
                  {project.invariants.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 border border-ink"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-6 md:col-span-5">
              <div className="border border-rule bg-paper p-5">
                <h4 className="font-display text-sm font-bold text-ink">Design trade-off</h4>
                <p className="mt-2 text-sm leading-[1.65] text-graphite">{project.tradeoff}</p>
              </div>

              <div className="border border-rule bg-paper p-5">
                <h4 className="font-display text-sm font-bold text-ink">Reliability takeaway</h4>
                <p className="mt-2 text-sm leading-[1.65] text-graphite">
                  {project.reliabilityNote}
                </p>
              </div>

              <div className="border border-ink bg-surface p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Lock className="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
                  <span>{project.repository.label}</span>
                </div>
                <p className="mt-2 text-xs leading-[1.6] text-graphite">
                  {project.repository.note}
                </p>
                <button
                  type="button"
                  onClick={() => onRequestWalkthrough(project)}
                  className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-vermilion transition-colors"
                >
                  <span>Request walkthrough</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Traversal */}
        {prevProject && nextProject && allProjects.length > 1 && (
          <div className="flex items-center justify-between gap-4 border-t border-ink bg-paper px-6 py-4 md:px-8">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous:</span>
              <span>{prevProject.title}</span>
            </button>

            <span className="hidden font-mono-label text-[11px] text-graphite md:inline">
              {currentIndex + 1} / {allProjects.length}
            </span>

            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">Next:</span>
              <span>{nextProject.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

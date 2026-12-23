import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ContactFooter, type PrefillContactRequest } from './components/ContactFooter';
import { CutoutHero } from './components/CutoutHero';
import { DisciplineRibbon } from './components/DisciplineRibbon';
import { ExperienceSection } from './components/ExperienceSection';
import { Header } from './components/Header';
import { NoteModal } from './components/NoteModal';
import { PhilosophySection } from './components/PhilosophySection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { WritingSection } from './components/WritingSection';
import {
  PROJECTS,
  TECHNICAL_NOTES,
  type ExperienceTrack,
  type ProjectCaseStudy,
  type ProjectCategory,
  type TechnicalNote,
} from './data/portfolio';
import {
  filterProjects,
  parsePortfolioLocation,
  serializePortfolioUrl,
  type PortfolioSectionRoute,
} from './utils/portfolio';

function scrollToSection(section: PortfolioSectionRoute, behavior: ScrollBehavior = 'smooth') {
  if (section === 'home') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const target = document.getElementById(section);
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
  }
}

export default function App() {
  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parsePortfolioLocation(
            window.location.pathname,
            window.location.search,
            window.location.hash,
          )
        : null,
    [],
  );

  const [activeSection, setActiveSection] = useState<PortfolioSectionRoute>(
    initialRoute?.section ?? 'home',
  );
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>(
    initialRoute?.category ?? 'all',
  );
  const [selectedTrack, setSelectedTrack] = useState<ExperienceTrack>(
    initialRoute?.track ?? 'all',
  );
  const [activeCapability, setActiveCapability] = useState<string | null>(
    initialRoute?.skill ?? null,
  );
  const [selectedTopic, setSelectedTopic] = useState<string>(initialRoute?.topic ?? 'All');
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(() => {
    if (!initialRoute?.project) return null;
    return PROJECTS.find((project) => project.id === initialRoute.project) ?? null;
  });
  const [activeNote, setActiveNote] = useState<TechnicalNote | null>(() => {
    if (!initialRoute?.note) return null;
    return TECHNICAL_NOTES.find((note) => note.id === initialRoute.note) ?? null;
  });
  const [prefillRequest, setPrefillRequest] = useState<PrefillContactRequest | null>(null);
  const didInitialScrollRef = useRef(false);

  // Scroll to the initially requested deep-linked section once after mount.
  useEffect(() => {
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    if (initialRoute && initialRoute.section !== 'home') {
      const id = window.setTimeout(() => scrollToSection(initialRoute.section, 'auto'), 0);
      return () => window.clearTimeout(id);
    }
  }, [initialRoute]);

  // Keep the browser address bar canonical, hash-free, and synced with current route/filter state.
  useEffect(() => {
    const nextUrl = serializePortfolioUrl({
      section: activeSection,
      category: selectedCategory,
      track: selectedTrack,
      skill: activeCapability,
      project: activeProject?.id ?? null,
      note: activeNote?.id ?? null,
      topic: selectedTopic,
    });
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [
    activeSection,
    selectedCategory,
    selectedTrack,
    activeCapability,
    activeProject,
    activeNote,
    selectedTopic,
  ]);

  // Honor browser back/forward history changes seamlessly.
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parsePortfolioLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash,
      );
      setActiveSection(parsed.section);
      setSelectedCategory(parsed.category);
      setSelectedTrack(parsed.track);
      setActiveCapability(parsed.skill);
      setSelectedTopic(parsed.topic);
      setActiveProject(
        parsed.project ? (PROJECTS.find((p) => p.id === parsed.project) ?? null) : null,
      );
      setActiveNote(
        parsed.note ? (TECHNICAL_NOTES.find((n) => n.id === parsed.note) ?? null) : null,
      );
      if (!parsed.project && !parsed.note) {
        scrollToSection(parsed.section, 'smooth');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback(
    (path: string) => {
      const parsed = parsePortfolioLocation(path, '', '');
      const targetProject = parsed.project
        ? (PROJECTS.find((p) => p.id === parsed.project) ?? null)
        : null;
      const targetNote = parsed.note
        ? (TECHNICAL_NOTES.find((n) => n.id === parsed.note) ?? null)
        : null;

      setActiveProject(targetProject);
      setActiveNote(targetNote);
      setActiveSection(parsed.section);

      const canonicalUrl = serializePortfolioUrl({
        section: parsed.section,
        category: selectedCategory,
        track: selectedTrack,
        skill: activeCapability,
        project: targetProject?.id ?? null,
        note: targetNote?.id ?? null,
        topic: selectedTopic,
      });
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (canonicalUrl !== currentUrl) {
        window.history.pushState(null, '', canonicalUrl);
      }

      if (!targetProject && !targetNote) {
        scrollToSection(parsed.section, 'smooth');
      }
    },
    [selectedCategory, selectedTrack, activeCapability, selectedTopic],
  );

  const visibleProjects = useMemo(
    () => filterProjects(PROJECTS, selectedCategory, activeCapability),
    [selectedCategory, activeCapability],
  );

  const handleOpenProject = useCallback((project: ProjectCaseStudy) => {
    setActiveNote(null);
    setActiveSection('projects');
    setActiveProject(project);
    window.history.pushState(null, '', `/projects/${project.id}`);
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
    setActiveSection('projects');
  }, []);

  const handleOpenNote = useCallback((note: TechnicalNote) => {
    setActiveProject(null);
    setActiveSection('writing');
    setActiveNote(note);
    window.history.pushState(null, '', `/writing/${note.id}`);
  }, []);

  const handleCloseNote = useCallback(() => {
    setActiveNote(null);
    setActiveSection('writing');
  }, []);

  const handleSelectCapability = useCallback(
    (skill: string, targetSection: 'projects' | 'experience') => {
      const nextSkill = activeCapability === skill ? null : skill;
      setActiveCapability(nextSkill);
      if (targetSection === 'projects') {
        setSelectedCategory('all');
      } else {
        setSelectedTrack('all');
      }
      if (nextSkill) {
        setActiveSection(targetSection);
        scrollToSection(targetSection, 'smooth');
      }
    },
    [activeCapability],
  );

  const handleOpenRelatedProject = useCallback(
    (projectId: string) => {
      const match = PROJECTS.find((project) => project.id === projectId);
      if (match) {
        handleOpenProject(match);
      }
    },
    [handleOpenProject],
  );

  const handleRequestWalkthrough = useCallback((project: ProjectCaseStudy) => {
    setActiveProject(null);
    setActiveSection('contact');
    setPrefillRequest({
      intentId: 'walkthrough',
      subject: `Walkthrough request — ${project.title}`,
      nonce: Date.now(),
    });
    window.setTimeout(() => {
      scrollToSection('contact', 'smooth');
    }, 60);
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.setAttribute('tabindex', '-1');
            main.focus({ preventScroll: true });
            main.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Header onNavigate={handleNavigate} />

      <main id="main-content">
        <CutoutHero onNavigate={handleNavigate} />
        <DisciplineRibbon />
        <PhilosophySection />
        <ProjectsSection
          projects={visibleProjects}
          totalCount={PROJECTS.length}
          selectedCategory={selectedCategory}
          activeCapability={activeCapability}
          onSelectCategory={(category) => {
            setSelectedCategory(category);
            setActiveSection('projects');
          }}
          onClearCapability={() => setActiveCapability(null)}
          onOpenProject={handleOpenProject}
          onRequestWalkthrough={handleRequestWalkthrough}
        />
        <ExperienceSection
          selectedTrack={selectedTrack}
          activeCapability={activeCapability}
          onSelectTrack={(track) => {
            setSelectedTrack(track);
            setActiveSection('experience');
          }}
          onClearCapability={() => setActiveCapability(null)}
        />
        <CapabilitiesSection
          activeCapability={activeCapability}
          onSelectCapability={handleSelectCapability}
          onNavigate={handleNavigate}
        />
        <WritingSection
          selectedTopic={selectedTopic}
          onSelectTopic={(topic) => {
            setSelectedTopic(topic);
            setActiveSection('writing');
          }}
          onOpenNote={handleOpenNote}
        />
      </main>

      <ContactFooter prefillRequest={prefillRequest} onNavigate={handleNavigate} />

      <ProjectModal
        project={activeProject}
        allProjects={PROJECTS}
        onClose={handleCloseProject}
        onSelectProject={handleOpenProject}
        onRequestWalkthrough={handleRequestWalkthrough}
      />
      <NoteModal
        note={activeNote}
        allNotes={TECHNICAL_NOTES}
        onClose={handleCloseNote}
        onSelectNote={handleOpenNote}
        onOpenRelatedProject={handleOpenRelatedProject}
      />
    </div>
  );
}

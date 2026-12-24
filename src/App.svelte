<script lang="ts">
  import { onMount } from 'svelte';
  import CapabilitiesSection from './components/CapabilitiesSection.svelte';
  import ContactFooter, { type PrefillContactRequest } from './components/ContactFooter.svelte';
  import CutoutHero from './components/CutoutHero.svelte';
  import DisciplineRibbon from './components/DisciplineRibbon.svelte';
  import ExperienceSection from './components/ExperienceSection.svelte';
  import Header from './components/Header.svelte';
  import NoteModal from './components/NoteModal.svelte';
  import PhilosophySection from './components/PhilosophySection.svelte';
  import ProjectModal from './components/ProjectModal.svelte';
  import ProjectsSection from './components/ProjectsSection.svelte';
  import WritingSection from './components/WritingSection.svelte';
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
    resolveActiveSectionAtScroll,
    serializePortfolioUrl,
    type PortfolioSectionRoute,
  } from './utils/portfolio';

  const TRACKED_SECTIONS: PortfolioSectionRoute[] = [
    'projects',
    'experience',
    'capabilities',
    'writing',
    'contact',
  ];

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

  const initialRoute =
    typeof window !== 'undefined'
      ? parsePortfolioLocation(
          window.location.pathname,
          window.location.search,
          window.location.hash,
        )
      : null;

  const isBrowserReload =
    typeof window !== 'undefined' &&
    (window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)
      ?.type === 'reload';

  const resetContactOnReload =
    Boolean(isBrowserReload) &&
    initialRoute?.section === 'contact' &&
    !initialRoute.project &&
    !initialRoute.note;

  let suppressScrollSpyUntil = 0;
  function suppressScrollSpy(durationMs = 900) {
    suppressScrollSpyUntil = Date.now() + durationMs;
  }

  let activeSection = $state<PortfolioSectionRoute>(
    resetContactOnReload ? 'home' : (initialRoute?.section ?? 'home'),
  );
  let selectedCategory = $state<ProjectCategory>(initialRoute?.category ?? 'all');
  let selectedTrack = $state<ExperienceTrack>(initialRoute?.track ?? 'all');
  let activeCapability = $state<string | null>(initialRoute?.skill ?? null);
  let selectedTopic = $state<string>(initialRoute?.topic ?? 'All');
  let activeProject = $state<ProjectCaseStudy | null>(
    initialRoute?.project
      ? (PROJECTS.find((project) => project.id === initialRoute.project) ?? null)
      : null,
  );
  let activeNote = $state<TechnicalNote | null>(
    initialRoute?.note
      ? (TECHNICAL_NOTES.find((note) => note.id === initialRoute.note) ?? null)
      : null,
  );
  let prefillRequest = $state<PrefillContactRequest | null>(null);

  const visibleProjects = $derived(filterProjects(PROJECTS, selectedCategory, activeCapability));

  // Scroll to deep-linked section once after mount, sync URL on manual scroll, & handle back/forward history.
  onMount(() => {
    let scrollTimer: number | undefined;
    let rafId = 0;

    if (resetContactOnReload) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      suppressScrollSpy(500);
      window.scrollTo({ top: 0, behavior: 'instant' });
      scrollTimer = window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 0);
    } else if (initialRoute && initialRoute.section !== 'home') {
      suppressScrollSpy(500);
      scrollTimer = window.setTimeout(() => scrollToSection(initialRoute.section, 'instant'), 0);
    }

    const syncSectionFromScroll = () => {
      if (Date.now() < suppressScrollSpyUntil || activeProject || activeNote) {
        return;
      }
      const sections = TRACKED_SECTIONS.map((section) => {
        const element = document.getElementById(section);
        if (!element) return null;
        return {
          section,
          top: element.getBoundingClientRect().top + window.scrollY,
        };
      }).filter((entry): entry is { section: PortfolioSectionRoute; top: number } => entry !== null);

      const matched = resolveActiveSectionAtScroll(
        window.scrollY,
        window.innerHeight,
        document.documentElement.scrollHeight,
        sections,
      );
      if (matched !== activeSection) {
        activeSection = matched;
      }
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncSectionFromScroll);
    };

    const cancelScrollSpySuppression = () => {
      suppressScrollSpyUntil = 0;
    };

    const handlePopState = () => {
      const parsed = parsePortfolioLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash,
      );
      activeSection = parsed.section;
      selectedCategory = parsed.category;
      selectedTrack = parsed.track;
      activeCapability = parsed.skill;
      selectedTopic = parsed.topic;
      activeProject = parsed.project
        ? (PROJECTS.find((p) => p.id === parsed.project) ?? null)
        : null;
      activeNote = parsed.note
        ? (TECHNICAL_NOTES.find((n) => n.id === parsed.note) ?? null)
        : null;

      if (!parsed.project && !parsed.note) {
        suppressScrollSpy();
        scrollToSection(parsed.section, 'smooth');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', cancelScrollSpySuppression, { passive: true });
    window.addEventListener('touchstart', cancelScrollSpySuppression, { passive: true });
    window.addEventListener('popstate', handlePopState);
    return () => {
      cancelAnimationFrame(rafId);
      if (scrollTimer !== undefined) {
        window.clearTimeout(scrollTimer);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', cancelScrollSpySuppression);
      window.removeEventListener('touchstart', cancelScrollSpySuppression);
      window.removeEventListener('popstate', handlePopState);
    };
  });

  // Keep the browser address bar canonical, hash-free, and synced with current route/filter state.
  $effect(() => {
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
  });

  function handleNavigate(path: string) {
    const parsed = parsePortfolioLocation(path, '', '');
    const targetProject = parsed.project
      ? (PROJECTS.find((p) => p.id === parsed.project) ?? null)
      : null;
    const targetNote = parsed.note
      ? (TECHNICAL_NOTES.find((n) => n.id === parsed.note) ?? null)
      : null;

    activeProject = targetProject;
    activeNote = targetNote;
    activeSection = parsed.section;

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
      suppressScrollSpy();
      scrollToSection(parsed.section, 'smooth');
    }
  }

  function handleOpenProject(project: ProjectCaseStudy) {
    activeNote = null;
    activeSection = 'projects';
    activeProject = project;
    window.history.pushState(null, '', `/projects/${project.id}`);
  }

  function handleCloseProject() {
    activeProject = null;
    activeSection = 'projects';
  }

  function handleOpenNote(note: TechnicalNote) {
    activeProject = null;
    activeSection = 'writing';
    activeNote = note;
    window.history.pushState(null, '', `/writing/${note.id}`);
  }

  function handleCloseNote() {
    activeNote = null;
    activeSection = 'writing';
  }

  function handleSelectCapability(skill: string, targetSection: 'projects' | 'experience') {
    const nextSkill = activeCapability === skill ? null : skill;
    activeCapability = nextSkill;
    if (targetSection === 'projects') {
      selectedCategory = 'all';
    } else {
      selectedTrack = 'all';
    }
    if (nextSkill) {
      activeSection = targetSection;
      suppressScrollSpy();
      scrollToSection(targetSection, 'smooth');
    }
  }

  function handleOpenRelatedProject(projectId: string) {
    const match = PROJECTS.find((project) => project.id === projectId);
    if (match) {
      handleOpenProject(match);
    }
  }

  function handleRequestWalkthrough(project: ProjectCaseStudy) {
    activeProject = null;
    activeSection = 'contact';
    prefillRequest = {
      intentId: 'walkthrough',
      subject: `Walkthrough request — ${project.title}`,
      nonce: Date.now(),
    };
    suppressScrollSpy();
    window.setTimeout(() => {
      scrollToSection('contact', 'smooth');
    }, 60);
  }

  function handleSkipLink(event: MouseEvent) {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
      suppressScrollSpy();
      main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
</script>

<div class="min-h-screen bg-paper text-ink">
  <a
    href="#main-content"
    onclick={handleSkipLink}
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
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
      {selectedCategory}
      {activeCapability}
      onSelectCategory={(category) => {
        selectedCategory = category;
        activeSection = 'projects';
      }}
      onClearCapability={() => (activeCapability = null)}
      onOpenProject={handleOpenProject}
      onRequestWalkthrough={handleRequestWalkthrough}
    />
    <ExperienceSection
      {selectedTrack}
      {activeCapability}
      onSelectTrack={(track) => {
        selectedTrack = track;
        activeSection = 'experience';
      }}
      onClearCapability={() => (activeCapability = null)}
    />
    <CapabilitiesSection
      {activeCapability}
      onSelectCapability={handleSelectCapability}
      onNavigate={handleNavigate}
    />
    <WritingSection
      {selectedTopic}
      onSelectTopic={(topic) => {
        selectedTopic = topic;
        activeSection = 'writing';
      }}
      onOpenNote={handleOpenNote}
    />
  </main>

  <ContactFooter {prefillRequest} onNavigate={handleNavigate} />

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

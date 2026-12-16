import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ClassicView } from './components/ClassicView';
import { DiscoveriesModal } from './components/DiscoveriesModal';
import { EditorialSections } from './components/EditorialSections';
import { JourneyHud } from './components/JourneyHud';
import { ParkourCanvas } from './components/ParkourCanvas';
import { TopBar } from './components/TopBar';
import {
  DISCOVERY_NOTES,
  JOURNEY_SECTIONS,
  type CaseStudy,
} from './data/journeyContent';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const scrollProgressRef = useRef<number>(0);

  const [uiProgress, setUiProgress] = useState<number>(0);
  const [activeZoneIndex, setActiveZoneIndex] = useState<number>(0);
  const [classicMode, setClassicMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [collectedDiscoveries, setCollectedDiscoveries] = useState<string[]>([]);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
  const [discoveriesOpen, setDiscoveriesOpen] = useState<boolean>(false);
  const [toastNoteId, setToastNoteId] = useState<string | null>(null);

  const lastUiSyncRef = useRef<number>(0);
  const lastZoneRef = useRef<number>(0);

  // Sync scroll position deterministically to 3D course progress via GSAP ScrollTrigger
  useEffect(() => {
    if (classicMode) return;

    const computePiecewiseProgress = (): number => {
      const sections = JOURNEY_SECTIONS.map((meta) => ({
        meta,
        el: document.getElementById(meta.id),
      })).filter((item): item is { meta: (typeof JOURNEY_SECTIONS)[number]; el: HTMLElement } => Boolean(item.el));

      if (sections.length === 0) return 0;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      if (y <= 0) return 0;
      if (y >= maxScroll - 2) return 1;

      const anchorY = y + window.innerHeight * 0.38;

      for (let i = 0; i < sections.length; i++) {
        const { meta, el } = sections[i];
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (anchorY >= top && anchorY <= bottom) {
          const localT = (anchorY - top) / Math.max(1, el.offsetHeight);
          return meta.range[0] + localT * (meta.range[1] - meta.range[0]);
        }
      }

      return Math.min(1, Math.max(0, y / maxScroll));
    };

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: () => {
        const p = computePiecewiseProgress();
        scrollProgressRef.current = p;

        const now = performance.now();
        if (now - lastUiSyncRef.current > 45 || p <= 0.005 || p >= 0.995) {
          lastUiSyncRef.current = now;
          setUiProgress(p);
        }
      },
    });

    // Initial calculation
    const initialP = computePiecewiseProgress();
    scrollProgressRef.current = initialP;
    setUiProgress(initialP);

    return () => {
      st.kill();
    };
  }, [classicMode]);

  const handleActionChange = useCallback((_action: string, zoneIdx: number) => {
    setActiveZoneIndex(zoneIdx);
    if (zoneIdx !== lastZoneRef.current) {
      lastZoneRef.current = zoneIdx;
      soundEngine.playCheckpointTick();
    }
  }, []);

  const handleDiscoverBeacon = useCallback((id: string) => {
    setCollectedDiscoveries((prev) => {
      if (prev.includes(id)) return prev;
      setToastNoteId(id);
      return [...prev, id];
    });
  }, []);

  useEffect(() => {
    if (!toastNoteId) return;
    const timer = window.setTimeout(() => setToastNoteId(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastNoteId]);

  const handleJumpToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const offset = sectionId === 'hero' ? 0 : Math.max(0, el.offsetTop - 40);
    window.scrollTo({ top: offset, behavior: classicMode ? 'auto' : 'smooth' });
  }, [classicMode]);

  const handleJumpToProgress = useCallback((targetP: number) => {
    const p = Math.min(1, Math.max(0, targetP));
    const sec = JOURNEY_SECTIONS.find((s) => p >= s.range[0] && p <= s.range[1]) ?? JOURNEY_SECTIONS[0];
    const el = document.getElementById(sec.id);
    if (!el) return;
    const localT = (p - sec.range[0]) / Math.max(0.0001, sec.range[1] - sec.range[0]);
    const targetAnchorY = el.offsetTop + localT * el.offsetHeight;
    const scrollY = Math.max(0, targetAnchorY - window.innerHeight * 0.38);
    window.scrollTo({ top: scrollY, behavior: 'smooth' });
  }, []);

  const handleJumpToBeacon = useCallback(
    (beaconId: string) => {
      const progressMap: Record<string, number> = {
        'principle-minimalism': 0.165,
        'principle-momentum': 0.35,
        'principle-scale': 0.785,
      };
      const targetP = progressMap[beaconId] ?? 0.16;
      if (classicMode) {
        setClassicMode(false);
        window.setTimeout(() => handleJumpToProgress(targetP), 120);
      } else {
        handleJumpToProgress(targetP);
      }
    },
    [classicMode, handleJumpToProgress],
  );

  const handleReplayJourney = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  }, []);

  const activeSectionId = JOURNEY_SECTIONS[activeZoneIndex]?.id ?? 'hero';
  const toastNote = toastNoteId ? DISCOVERY_NOTES.find((n) => n.id === toastNoteId) : null;

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#141517] relative overflow-x-hidden">
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#141517] focus:text-white focus:text-xs"
      >
        Skip to main content
      </a>

      <TopBar activeSectionId={activeSectionId} onNavigate={handleJumpToSection} />

      {!classicMode && (
        <ParkourCanvas
          scrollProgressRef={scrollProgressRef}
          collectedDiscoveries={collectedDiscoveries}
          onDiscoverBeacon={handleDiscoverBeacon}
          onActionChange={handleActionChange}
        />
      )}

      {classicMode ? (
        <ClassicView
          onSelectCaseStudy={setSelectedCaseStudy}
          onJumpToSection={handleJumpToSection}
          onSwitchToInteractive={() => setClassicMode(false)}
        />
      ) : (
        <EditorialSections
          progress={uiProgress}
          onSelectCaseStudy={setSelectedCaseStudy}
          onJumpToSection={handleJumpToSection}
          onJumpToProgress={handleJumpToProgress}
          onReplayJourney={handleReplayJourney}
        />
      )}

      {/* Subtle Field Note Discovery Notification */}
      {toastNote && (
        <div
          role="status"
          className="fixed top-18 right-5 z-40 max-w-xs bg-[#141517] text-white p-4 border border-white/10 shadow-md"
        >
          <div className="flex items-center justify-between gap-3 text-[11px] text-white/65 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[#E8471B] font-medium">
              <Compass className="w-3.5 h-3.5" />
              <span>{toastNote.index} Unlocked</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setToastNoteId(null);
                setDiscoveriesOpen(true);
              }}
              className="underline hover:text-white cursor-pointer"
            >
              Read
            </button>
          </div>
          <div className="font-display text-sm font-semibold">{toastNote.title}</div>
        </div>
      )}

      <JourneyHud
        progress={uiProgress}
        activeZoneIndex={activeZoneIndex}
        collectedCount={collectedDiscoveries.length}
        audioEnabled={audioEnabled}
        classicMode={classicMode}
        onToggleAudio={handleToggleAudio}
        onToggleClassicMode={() => setClassicMode((prev) => !prev)}
        onOpenDiscoveries={() => setDiscoveriesOpen(true)}
        onJumpToSection={handleJumpToSection}
      />

      <CaseStudyModal
        study={selectedCaseStudy}
        onClose={() => setSelectedCaseStudy(null)}
        onStartProject={() => handleJumpToSection('contact')}
      />

      <DiscoveriesModal
        open={discoveriesOpen}
        collectedIds={collectedDiscoveries}
        onClose={() => setDiscoveriesOpen(false)}
        onJumpToBeacon={handleJumpToBeacon}
      />
    </div>
  );
}

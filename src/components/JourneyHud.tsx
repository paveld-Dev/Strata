import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Volume2, VolumeX, Layers } from 'lucide-react';
import { JOURNEY_SECTIONS, DISCOVERY_NOTES } from '../data/journeyContent';

interface JourneyHudProps {
  progress: number;
  activeZoneIndex: number;
  collectedCount: number;
  audioEnabled: boolean;
  classicMode: boolean;
  onToggleAudio: () => void;
  onToggleClassicMode: () => void;
  onOpenDiscoveries: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export const JourneyHud: React.FC<JourneyHudProps> = ({
  progress,
  activeZoneIndex,
  collectedCount,
  audioEnabled,
  classicMode,
  onToggleAudio,
  onToggleClassicMode,
  onOpenDiscoveries,
  onJumpToSection,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const pct = Math.round(progress * 100);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(920px,94vw)] pointer-events-none">
      <div className="flex justify-center mb-1.5">
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-[#57595E] hover:text-[#141517] bg-[#F4F3EF]/95 border border-[#141517]/15 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Show Journey Bar' : 'Hide Controls'}</span>
        </button>
      </div>

      <div
        className={`pointer-events-auto bg-[#F4F3EF]/95 border border-[#141517]/15 shadow-sm transition-all duration-200 origin-bottom ${
          collapsed ? 'opacity-0 translate-y-4 pointer-events-none h-0 overflow-hidden border-0' : 'opacity-100 translate-y-0'
        }`}
      >
        {/* Top thin progress track */}
        <div className="h-[2px] w-full bg-[#141517]/10 relative overflow-hidden">
          <div
            className="h-full bg-[#E8471B] transition-[width] duration-75"
            style={{ width: `${Math.max(2, pct)}%` }}
          />
        </div>

        <div className="px-3 md:px-4 py-2 flex items-center justify-between gap-3">
          {/* Checkpoints */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {JOURNEY_SECTIONS.map((sec, idx) => {
              const isCurrent = idx === activeZoneIndex;
              const isPassed = idx < activeZoneIndex;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onJumpToSection(sec.id)}
                  title={sec.label}
                  className={`px-2 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8471B] ${
                    isCurrent
                      ? 'bg-[#141517] text-white'
                      : isPassed
                        ? 'text-[#141517] hover:bg-[#141517]/8'
                        : 'text-[#57595E] hover:text-[#141517] hover:bg-[#141517]/5'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Right utility controls */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-block font-mono text-xs text-[#57595E] tabular-nums pr-1">
              {String(pct).padStart(2, '0')}%
            </span>

            <button
              type="button"
              onClick={onOpenDiscoveries}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#141517] border border-[#141517]/15 hover:border-[#E8471B] hover:text-[#E8471B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              title="Architectural Field Notes"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                {collectedCount}/{DISCOVERY_NOTES.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={audioEnabled}
              title={audioEnabled ? 'Mute Footsteps & Chimes' : 'Enable Subtle Audio'}
              className={`p-1.5 border transition-colors duration-150 cursor-pointer shrink-0 ${
                audioEnabled
                  ? 'border-[#E8471B] text-[#E8471B] bg-[#E8471B]/5'
                  : 'border-[#141517]/15 text-[#57595E] hover:text-[#141517]'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleClassicMode}
              aria-pressed={classicMode}
              title="Toggle Classic / Reduced-Motion View"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                classicMode
                  ? 'border-[#141517] bg-[#141517] text-white'
                  : 'border-[#141517]/15 text-[#57595E] hover:text-[#141517]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{classicMode ? '3D Journey' : 'Classic View'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

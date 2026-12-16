import React, { useEffect } from 'react';
import { X, Compass, Check } from 'lucide-react';
import { DISCOVERY_NOTES } from '../data/journeyContent';

interface DiscoveriesModalProps {
  open: boolean;
  collectedIds: string[];
  onClose: () => void;
  onJumpToBeacon: (id: string) => void;
}

export const DiscoveriesModal: React.FC<DiscoveriesModalProps> = ({
  open,
  collectedIds,
  onClose,
  onJumpToBeacon,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="discoveries-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#141517]/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#F4F3EF] border border-[#141517]/20 p-6 md:p-8 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#141517]/12">
          <div>
            <span className="text-xs text-[#57595E]">Architectural Field Notes</span>
            <h3 id="discoveries-title" className="font-display text-2xl font-bold tracking-tight text-[#141517] mt-1">
              Hidden Discoveries ({collectedIds.length} of {DISCOVERY_NOTES.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close field notes"
            className="p-2 text-[#57595E] hover:text-[#141517] border border-[#141517]/15 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#57595E] mt-4">
          Three geometric beacons sit along the architectural course. Pass near them as you scroll or click them directly in the 3D scene to unlock Strata's core engineering principles.
        </p>

        <div className="mt-6 space-y-4">
          {DISCOVERY_NOTES.map((note) => {
            const unlocked = collectedIds.includes(note.id);
            return (
              <div
                key={note.id}
                className={`p-5 border transition-colors ${
                  unlocked
                    ? 'bg-[#EAE8E1] border-[#141517]/20'
                    : 'bg-[#F4F3EF] border-[#141517]/10'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 text-xs text-[#57595E]">
                    <span>{note.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.locationLabel}</span>
                  </div>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#E8471B]">
                      <Check className="w-3.5 h-3.5" />
                      <span>Discovered</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToBeacon(note.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#141517] hover:text-[#E8471B] cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Locate</span>
                    </button>
                  )}
                </div>

                {unlocked ? (
                  <>
                    <h4 className="font-display text-lg font-semibold text-[#141517]">
                      {note.title}
                    </h4>
                    <p className="text-sm text-[#141517]/80 mt-1.5 leading-relaxed">
                      {note.body}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#57595E] italic">
                    Unclaimed beacon along the course. Scroll past or click the prism in 3D space to unlock.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

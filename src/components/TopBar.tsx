import React from 'react';

interface TopBarProps {
  activeSectionId: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'impact', label: 'Impact' },
];

export const TopBar: React.FC<TopBarProps> = ({ activeSectionId, onNavigate }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#F4F3EF]/95 border-b border-[#141517]/10">
      <div className="max-w-[1440px] mx-auto h-full px-5 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          className="font-display text-lg font-bold tracking-tight text-[#141517] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8471B] focus-visible:outline-offset-4"
        >
          Strata
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8471B] focus-visible:outline-offset-4 ${
                  isActive
                    ? 'text-[#141517]'
                    : 'text-[#57595E] hover:text-[#141517]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#E8471B] transition-transform duration-150 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#141517] hover:bg-[#E8471B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8471B] focus-visible:outline-offset-2"
          >
            Start Project
          </button>
        </div>
      </div>
    </header>
  );
};

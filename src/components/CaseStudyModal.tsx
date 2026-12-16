import React, { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import type { CaseStudy } from '../data/journeyContent';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onStartProject: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  study,
  onClose,
  onStartProject,
}) => {
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#141517]/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#F4F3EF] border border-[#141517]/20 p-6 md:p-10 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#141517]/12">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#57595E] mb-2">
              <span>{study.client}</span>
              <span aria-hidden="true">/</span>
              <span>{study.sector}</span>
              <span aria-hidden="true">/</span>
              <span className="font-mono tabular-nums">{study.year}</span>
            </div>
            <h3 id="case-study-title" className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#141517]">
              {study.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2 text-[#57595E] hover:text-[#141517] border border-[#141517]/15 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-6 border-b border-[#141517]/12 flex items-baseline justify-between gap-4">
          <span className="text-xs font-medium text-[#57595E]">Measured Outcome</span>
          <span className="font-display text-xl md:text-2xl font-bold text-[#E8471B] tabular-nums">
            {study.impactMetric}
          </span>
        </div>

        <div className="py-6 space-y-6 text-sm leading-relaxed text-[#141517]/85">
          <div>
            <h4 className="font-display text-sm font-semibold text-[#141517] mb-1.5">
              Structural Challenge
            </h4>
            <p>{study.challenge}</p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#141517] mb-1.5">
              Architectural Solution
            </h4>
            <p>{study.solution}</p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#141517] mb-2">
              Verified Results
            </h4>
            <ul className="space-y-2">
              {study.results.map((res) => (
                <li key={res} className="flex items-start gap-2.5">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-[#E8471B] shrink-0" aria-hidden="true" />
                  <span>{res}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#141517]/12 flex items-center justify-between gap-4">
          <span className="text-xs text-[#57595E]">{study.accentTag}</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartProject();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#141517] hover:bg-[#E8471B] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Discuss Similar Engagement</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

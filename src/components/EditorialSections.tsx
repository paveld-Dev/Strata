import React, { useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import {
  ABOUT_MILESTONES,
  IMPACT_METRICS,
  PORTFOLIO_CASES,
  PROCESS_STAGES,
  SERVICES_DATA,
  TESTIMONIALS,
  type CaseStudy,
} from '../data/journeyContent';
import { ContactForm } from './ContactForm';

interface EditorialSectionsProps {
  progress: number;
  onSelectCaseStudy: (study: CaseStudy) => void;
  onJumpToSection: (sectionId: string) => void;
  onJumpToProgress: (p: number) => void;
  onReplayJourney: () => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  progress,
  onSelectCaseStudy,
  onJumpToSection,
  onJumpToProgress,
  onReplayJourney,
}) => {
  const [selectedServiceIdx, setSelectedServiceIdx] = useState<number>(0);

  // Determine active sub-stages smoothly from progress
  const activeServiceIndex = SERVICES_DATA.findIndex(
    (s) => progress >= s.progressRange[0] && progress < s.progressRange[1],
  );
  const effectiveServiceIdx = activeServiceIndex >= 0 ? activeServiceIndex : selectedServiceIdx;

  const activeProcessIndex = PROCESS_STAGES.findIndex(
    (st) => progress >= st.progressRange[0] && progress < st.progressRange[1],
  );

  return (
    <main className="relative z-10 pointer-events-none">
      {/* =================================================================== */}
      {/* 01. HERO — The Starting Point (0.00 -> 0.11)                        */}
      {/* =================================================================== */}
      <section
        id="hero"
        data-section-id="hero"
        className="min-h-[115vh] pt-24 pb-20 px-5 md:px-10 max-w-[1440px] mx-auto flex flex-col justify-between"
      >
        <div className="max-w-xl pt-6 md:pt-12 pointer-events-auto">
          <div className="flex items-center gap-2 text-xs text-[#57595E] mb-4">
            <span>Strata Architecture & Engineering</span>
            <span aria-hidden="true">·</span>
            <span>Zurich / New York</span>
          </div>

          <h1
            className="font-display font-bold tracking-tight text-[#141517] leading-[0.98]"
            style={{ fontSize: 'clamp(2.75rem, 5.2vw, 4.75rem)' }}
          >
            Built to Go Beyond.
          </h1>

          <p className="mt-5 text-base md:text-lg text-[#141517]/80 leading-relaxed max-w-md">
            We design and engineer enduring digital products, spatial web systems, and resilient enterprise platforms. Scroll to move through the course.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onJumpToSection('about')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wide text-white bg-[#141517] hover:bg-[#E8471B] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Begin the Ascent</span>
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('portfolio')}
              className="px-4 py-3 text-xs font-medium text-[#141517] border border-[#141517]/20 hover:border-[#141517] bg-[#F4F3EF]/90 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              Selected Work
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 text-xs text-[#57595E] pb-12">
          <span className="w-8 h-[1px] bg-[#141517]/30" aria-hidden="true" />
          <span>Scroll vertically to guide the runner across all eight architectural milestones</span>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 02. ABOUT US — The Ascent (0.11 -> 0.24)                            */}
      {/* =================================================================== */}
      <section
        id="about"
        data-section-id="about"
        className="min-h-[135vh] py-20 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-start"
      >
        <div className="w-full max-w-md bg-[#F4F3EF]/94 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>01. About Strata</span>
            <span>The Ascent</span>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#141517] leading-tight">
            Engineering momentum through structural clarity.
          </h2>

          <p className="mt-3 text-sm text-[#57595E] leading-relaxed">
            Every climb begins with load-bearing fundamentals. We unite industrial-grade systems architecture with tactile interface craft.
          </p>

          <div className="mt-7 divide-y divide-[#141517]/10">
            {ABOUT_MILESTONES.map((m) => {
              const reached = progress >= m.progressThreshold;
              return (
                <div
                  key={m.index}
                  className={`py-4 transition-opacity duration-200 ${
                    reached ? 'opacity-100' : 'opacity-65'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-[#141517]">
                      <span className={`mr-2 font-mono text-xs ${reached ? 'text-[#E8471B]' : 'text-[#57595E]'}`}>
                        {m.index}.
                      </span>
                      {m.title}
                    </h3>
                    <span className="font-mono text-xs text-[#57595E] tabular-nums shrink-0">
                      {m.metric}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#141517]/80 leading-relaxed">
                    {m.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 03. SERVICES — Navigate the Possibilities (0.24 -> 0.40)            */}
      {/* =================================================================== */}
      <section
        id="services"
        data-section-id="services"
        className="min-h-[165vh] py-24 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-end"
      >
        <div className="w-full max-w-lg bg-[#F4F3EF]/94 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>02. Capabilities</span>
            <span>Navigate the Possibilities</span>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#141517] leading-tight">
            Four interconnected disciplines built for complex terrain.
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-1.5 bg-[#EAE8E1] p-1">
            {SERVICES_DATA.map((srv, idx) => {
              const isSelected = effectiveServiceIdx === idx;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedServiceIdx(idx);
                    onJumpToProgress((srv.progressRange[0] + srv.progressRange[1]) / 2);
                  }}
                  className={`px-3 py-2 text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#141517] text-white'
                      : 'text-[#57595E] hover:text-[#141517]'
                  }`}
                >
                  <span className="font-mono mr-1.5 opacity-75">{srv.index}</span>
                  <span className="truncate">{srv.mechanic}</span>
                </button>
              );
            })}
          </div>

          {(() => {
            const active = SERVICES_DATA[effectiveServiceIdx] ?? SERVICES_DATA[0];
            return (
              <div className="mt-6 pt-5 border-t border-[#141517]/10">
                <div className="flex items-center gap-2 text-xs text-[#57595E] mb-2">
                  <span className="font-mono text-[#E8471B]">{active.index}</span>
                  <span aria-hidden="true">/</span>
                  <span>{active.mechanic}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#141517]">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#141517]/80 leading-relaxed">
                  {active.summary}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#57595E]">
                  {active.deliverables.map((d, dIdx) => (
                    <React.Fragment key={d}>
                      <span className="text-[#141517] font-medium">{d}</span>
                      {dIdx < active.deliverables.length - 1 && <span aria-hidden="true">·</span>}
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[#141517]/10 flex items-baseline justify-between gap-3">
                  <span className="text-xs text-[#57595E]">Typical Outcome</span>
                  <span className="text-xs font-semibold text-[#141517]">{active.outcome}</span>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 04. OUR PROCESS — Overcoming Complexity (0.40 -> 0.56)              */}
      {/* =================================================================== */}
      <section
        id="process"
        data-section-id="process"
        className="min-h-[165vh] py-24 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-start"
      >
        <div className="w-full max-w-lg bg-[#F4F3EF]/94 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>03. Methodology</span>
            <span>Overcoming Complexity</span>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#141517] leading-tight">
            Discover, Strategize, Design, Develop, Deliver.
          </h2>

          <div className="mt-6 divide-y divide-[#141517]/10">
            {PROCESS_STAGES.map((stage, idx) => {
              const isCurrent = activeProcessIndex === idx;
              const isPassed = progress >= stage.progressRange[1];
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => onJumpToProgress((stage.progressRange[0] + stage.progressRange[1]) / 2)}
                  className="w-full text-left py-3.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8471B]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isCurrent || isPassed ? 'text-[#E8471B] font-medium' : 'text-[#57595E]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-display text-lg font-semibold text-[#141517] group-hover:text-[#E8471B] transition-colors">
                        {stage.title}
                      </span>
                    </div>
                    <span className="text-xs text-[#57595E]">{stage.obstacle}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#141517]/80 leading-relaxed">
                    {stage.description}
                  </p>
                  <div className="mt-1.5 text-xs text-[#57595E]">
                    Artifact: <span className="text-[#141517]">{stage.artifact}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 05. PORTFOLIO — The Achievement Gallery (0.56 -> 0.72)              */}
      {/* =================================================================== */}
      <section
        id="portfolio"
        data-section-id="portfolio"
        className="min-h-[165vh] py-24 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-end"
      >
        <div className="w-full max-w-xl bg-[#F4F3EF]/94 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>04. Selected Work</span>
            <span>The Achievement Gallery</span>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#141517] leading-tight">
            Shipped systems measured in operational velocity.
          </h2>

          <div className="mt-6 space-y-4">
            {PORTFOLIO_CASES.map((study) => (
              <article
                key={study.id}
                className="p-5 bg-[#EAE8E1]/85 border border-[#141517]/12 hover:border-[#141517]/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#57595E] mb-2">
                  <div>
                    <span>{study.client}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{study.sector}</span>
                  </div>
                  <span className="font-mono tabular-nums text-[#E8471B] font-medium">
                    {study.impactMetric}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#141517]">
                  {study.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#141517]/80 leading-relaxed">
                  {study.summary}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#57595E]">{study.accentTag}</span>
                  <button
                    type="button"
                    onClick={() => onSelectCaseStudy(study)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141517] hover:text-[#E8471B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Inspect Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 06. BUSINESS IMPACT — The Summit (0.72 -> 0.84)                     */}
      {/* =================================================================== */}
      <section
        id="impact"
        data-section-id="impact"
        className="min-h-[125vh] py-24 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-start"
      >
        <div className="w-full max-w-lg bg-[#F4F3EF]/94 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>05. Business Impact</span>
            <span>The Summit</span>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#141517] leading-tight">
            Monumental scale verified across global deployments.
          </h2>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#141517]/12">
            {IMPACT_METRICS.map((m) => (
              <div key={m.label}>
                <div className="font-display text-3xl md:text-4xl font-bold text-[#141517] tabular-nums">
                  {m.value}
                </div>
                <div className="mt-1 text-sm font-semibold text-[#E8471B]">{m.label}</div>
                <p className="mt-1 text-xs text-[#57595E] leading-relaxed">{m.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 07. TESTIMONIALS — The Checkpoint (0.84 -> 0.92)                    */}
      {/* =================================================================== */}
      <section
        id="testimonials"
        data-section-id="testimonials"
        className="min-h-[95vh] py-20 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-end"
      >
        <div className="w-full max-w-xl bg-[#F4F3EF]/95 border border-[#141517]/12 p-6 md:p-8 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>06. Partner Perspectives</span>
            <span>The Checkpoint</span>
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight text-[#141517] leading-tight">
            Trusted by leaders shipping high-stakes products.
          </h2>

          <div className="mt-6 divide-y divide-[#141517]/10">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.author} className="py-5 first:pt-2 last:pb-0">
                <p className="text-sm md:text-base text-[#141517] leading-relaxed">
                  “{t.quote}”
                </p>
                <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57595E]">
                  <div>
                    <span className="font-semibold text-[#141517]">{t.author}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{t.role}, {t.company}</span>
                  </div>
                  <span className="font-mono text-[#E8471B]">{t.outcome}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 08. CONTACT — The Final Destination (0.92 -> 1.00)                  */}
      {/* =================================================================== */}
      <section
        id="contact"
        data-section-id="contact"
        className="min-h-[115vh] pt-20 pb-32 px-5 md:px-10 max-w-[1440px] mx-auto flex items-center justify-start"
      >
        <div className="w-full max-w-xl bg-[#F4F3EF]/95 border border-[#141517]/15 p-6 md:p-10 pointer-events-auto">
          <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
            <span>07. The Final Destination</span>
            <span>Apex Overlook</span>
          </div>

          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-[#141517] leading-[1.02]">
            Your Next Move Starts Here.
          </h2>

          <p className="mt-3 text-sm text-[#57595E] leading-relaxed">
            Tell us what you are building. Our engineering and design principals review every inquiry directly.
          </p>

          <div className="mt-6">
            <ContactForm onReplayJourney={onReplayJourney} showReplay />
          </div>

          <div className="mt-8 pt-6 border-t border-[#141517]/12 flex flex-wrap items-center justify-between gap-4 text-xs text-[#57595E]">
            <div>
              <span>hello@strata-systems.studio</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>+1 (212) 555-0194</span>
            </div>
            <span>© 2026 Strata Architectural Systems</span>
          </div>
        </div>
      </section>
    </main>
  );
};

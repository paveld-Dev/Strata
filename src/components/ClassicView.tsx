import React from 'react';
import { ArrowUpRight } from 'lucide-react';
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

interface ClassicViewProps {
  onSelectCaseStudy: (study: CaseStudy) => void;
  onJumpToSection: (sectionId: string) => void;
  onSwitchToInteractive: () => void;
}

export const ClassicView: React.FC<ClassicViewProps> = ({
  onSelectCaseStudy,
  onJumpToSection,
  onSwitchToInteractive,
}) => {
  return (
    <main className="relative z-10 bg-[#F4F3EF] text-[#141517] pt-24 pb-28">
      <div className="max-w-[1200px] mx-auto px-5 md:px-10 space-y-24">
        {/* Hero */}
        <section id="hero" data-section-id="hero" className="pt-8 pb-12 border-b border-[#141517]/12">
          <div className="flex items-center justify-between gap-4 text-xs text-[#57595E] mb-4">
            <span>Strata Architecture & Engineering · Classic Accessible Layout</span>
            <button
              type="button"
              onClick={onSwitchToInteractive}
              className="text-xs font-semibold text-[#E8471B] hover:underline cursor-pointer"
            >
              Launch 3D Parkour Experience
            </button>
          </div>
          <h1
            className="font-display font-bold tracking-tight text-[#141517] leading-[0.98] max-w-3xl"
            style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)' }}
          >
            Built to Go Beyond.
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#57595E] max-w-2xl leading-relaxed">
            We design and engineer enduring digital products, spatial web systems, and resilient enterprise platforms built on structural clarity.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onJumpToSection('contact')}
              className="px-6 py-3 text-xs font-semibold text-white bg-[#141517] hover:bg-[#E8471B] transition-colors cursor-pointer"
            >
              Schedule Discovery Call
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('portfolio')}
              className="px-5 py-3 text-xs font-medium text-[#141517] border border-[#141517]/20 hover:border-[#141517] transition-colors cursor-pointer"
            >
              Explore Case Studies
            </button>
          </div>
        </section>

        {/* About */}
        <section id="about" data-section-id="about" className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <span className="text-xs text-[#57595E]">01. About Strata</span>
            <h2 className="font-display text-3xl font-bold tracking-tight mt-2">
              Engineering momentum through structural clarity.
            </h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#141517]/12">
            {ABOUT_MILESTONES.map((m) => (
              <div key={m.index} className="py-5 first:pt-0">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold">
                    <span className="font-mono text-xs text-[#E8471B] mr-2">{m.index}.</span>
                    {m.title}
                  </h3>
                  <span className="font-mono text-xs text-[#57595E] tabular-nums">{m.metric}</span>
                </div>
                <p className="mt-2 text-sm text-[#57595E] leading-relaxed">{m.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Services */}
        <section id="services" data-section-id="services" className="pt-12 border-t border-[#141517]/12">
          <span className="text-xs text-[#57595E]">02. Capabilities</span>
          <h2 className="font-display text-3xl font-bold tracking-tight mt-2 mb-8">
            Navigate the Possibilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES_DATA.map((srv) => (
              <div key={srv.id} className="p-6 bg-[#EAE8E1] border border-[#141517]/12">
                <div className="flex items-center justify-between text-xs text-[#57595E] mb-2">
                  <span className="font-mono text-[#E8471B]">{srv.index}</span>
                  <span>{srv.outcome}</span>
                </div>
                <h3 className="font-display text-xl font-bold">{srv.title}</h3>
                <p className="mt-2 text-sm text-[#57595E] leading-relaxed">{srv.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#141517]">
                  {srv.deliverables.map((d, i) => (
                    <React.Fragment key={d}>
                      <span>{d}</span>
                      {i < srv.deliverables.length - 1 && <span aria-hidden="true">·</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Process */}
        <section id="process" data-section-id="process" className="pt-12 border-t border-[#141517]/12">
          <span className="text-xs text-[#57595E]">03. Methodology</span>
          <h2 className="font-display text-3xl font-bold tracking-tight mt-2 mb-8">
            Overcoming Complexity
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PROCESS_STAGES.map((st) => (
              <div key={st.step} className="p-5 border border-[#141517]/12 bg-[#F4F3EF]">
                <span className="font-mono text-xs text-[#E8471B]">{st.step}</span>
                <h3 className="font-display text-lg font-bold mt-1">{st.title}</h3>
                <p className="mt-2 text-xs text-[#57595E] leading-relaxed">{st.description}</p>
                <div className="mt-3 text-xs font-medium text-[#141517]">{st.artifact}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Portfolio */}
        <section id="portfolio" data-section-id="portfolio" className="pt-12 border-t border-[#141517]/12">
          <span className="text-xs text-[#57595E]">04. Selected Work</span>
          <h2 className="font-display text-3xl font-bold tracking-tight mt-2 mb-8">
            The Achievement Gallery
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PORTFOLIO_CASES.map((study) => (
              <article key={study.id} className="p-6 bg-[#EAE8E1] border border-[#141517]/12 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#57595E] mb-3">
                    <span>{study.client} · {study.year}</span>
                    <span className="font-mono text-[#E8471B] font-medium">{study.impactMetric}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{study.title}</h3>
                  <p className="mt-2 text-sm text-[#57595E] leading-relaxed">{study.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCaseStudy(study)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#141517] hover:text-[#E8471B] cursor-pointer"
                >
                  <span>Inspect Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Impact */}
        <section id="impact" data-section-id="impact" className="pt-12 border-t border-[#141517]/12">
          <span className="text-xs text-[#57595E]">05. Business Impact</span>
          <h2 className="font-display text-3xl font-bold tracking-tight mt-2 mb-8">The Summit</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {IMPACT_METRICS.map((m) => (
              <div key={m.label}>
                <div className="font-display text-4xl font-bold tabular-nums">{m.value}</div>
                <div className="mt-1 text-sm font-semibold text-[#E8471B]">{m.label}</div>
                <p className="mt-1 text-xs text-[#57595E] leading-relaxed">{m.context}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" data-section-id="testimonials" className="pt-12 border-t border-[#141517]/12">
          <span className="text-xs text-[#57595E]">06. Partner Perspectives</span>
          <h2 className="font-display text-3xl font-bold tracking-tight mt-2 mb-8">The Checkpoint</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.author} className="p-6 border border-[#141517]/12 bg-[#EAE8E1]/60">
                <p className="text-sm leading-relaxed">“{t.quote}”</p>
                <footer className="mt-4 pt-4 border-t border-[#141517]/10 text-xs text-[#57595E]">
                  <div className="font-semibold text-[#141517]">{t.author}</div>
                  <div>{t.role}, {t.company}</div>
                  <div className="mt-1 font-mono text-[#E8471B]">{t.outcome}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" data-section-id="contact" className="pt-12 border-t border-[#141517]/12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <span className="text-xs text-[#57595E]">07. The Final Destination</span>
            <h2 className="font-display text-4xl font-bold tracking-tight mt-2">
              Your Next Move Starts Here.
            </h2>
            <p className="mt-3 text-sm text-[#57595E] leading-relaxed">
              Share your timeline and technical scope. Our principals respond within one business day.
            </p>
            <div className="mt-6 text-xs text-[#57595E] space-y-1">
              <div>hello@strata-systems.studio</div>
              <div>Zurich · New York</div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactForm showReplay={false} />
          </div>
        </section>
      </div>
    </main>
  );
};

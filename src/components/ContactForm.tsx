import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface ContactFormProps {
  onReplayJourney?: () => void;
  showReplay?: boolean;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  onReplayJourney,
  showReplay = true,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('Digital Product Architecture');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setError('Please share a brief overview of your project scope.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-[#EAE8E1] border border-[#141517]/15 p-6 md:p-8">
        <div className="flex items-center gap-2.5 text-[#E8471B] mb-3">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-wide uppercase">Inquiry Received</span>
        </div>
        <h3 className="font-display text-2xl font-bold text-[#141517]">
          We have received your brief, {name.trim()}.
        </h3>
        <p className="text-sm text-[#57595E] mt-2 leading-relaxed">
          A partner from our architecture and engineering team will respond to{' '}
          <span className="text-[#141517] font-medium">{email.trim()}</span> within one business day with proposed discovery times.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName('');
              setEmail('');
              setMessage('');
            }}
            className="px-4 py-2 text-xs font-medium text-[#141517] border border-[#141517]/20 hover:border-[#141517] transition-colors cursor-pointer"
          >
            Send Another Note
          </button>
          {showReplay && onReplayJourney && (
            <button
              type="button"
              onClick={onReplayJourney}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#141517] hover:bg-[#E8471B] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Journey</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-medium text-[#57595E] mb-1.5">
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F4F3EF] border border-[#141517]/20 text-[#141517] placeholder:text-[#57595E]/55 focus:outline-none focus:border-[#E8471B]"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-medium text-[#57595E] mb-1.5">
            Work Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F4F3EF] border border-[#141517]/20 text-[#141517] placeholder:text-[#57595E]/55 focus:outline-none focus:border-[#E8471B]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-scope" className="block text-xs font-medium text-[#57595E] mb-1.5">
          Primary Focus
        </label>
        <select
          id="contact-scope"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm bg-[#F4F3EF] border border-[#141517]/20 text-[#141517] focus:outline-none focus:border-[#E8471B]"
        >
          <option value="Digital Product Architecture">Digital Product Architecture</option>
          <option value="Interactive & Spatial Experiences">Interactive & Spatial Experiences</option>
          <option value="Cloud & Systems Engineering">Cloud & Systems Engineering</option>
          <option value="Product Strategy & Technical Audit">Product Strategy & Technical Audit</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-medium text-[#57595E] mb-1.5">
          Project Context & Timeline
        </label>
        <textarea
          id="contact-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Outline the system, launch milestone, or architectural challenge you are solving."
          className="w-full px-3.5 py-2.5 text-sm bg-[#F4F3EF] border border-[#141517]/20 text-[#141517] placeholder:text-[#57595E]/55 focus:outline-none focus:border-[#E8471B] resize-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#E8471B]">
          {error}
        </p>
      )}

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wide text-white bg-[#141517] hover:bg-[#E8471B] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Schedule Discovery Call</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        {showReplay && onReplayJourney && (
          <button
            type="button"
            onClick={onReplayJourney}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#57595E] hover:text-[#141517] border border-[#141517]/15 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Journey</span>
          </button>
        )}
      </div>
    </form>
  );
};

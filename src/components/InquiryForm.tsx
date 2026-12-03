import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Send, Loader2 } from 'lucide-react';
import { publicApi } from '../lib/api';

const PROJECT_TYPES = [
  'Website Development',
  'Video Editing',
  'Photo Editing',
  'AI Solution',
  'Game Development',
  'Other',
];

const BUDGET_RANGES = [
  'Under ₹10,000 / $120',
  '₹10,000 – ₹25,000 / $120 – $300',
  '₹25,000 – ₹60,000 / $300 – $750',
  '₹60,000+ / $750+',
  'Need a Custom Quote',
];

const TIMELINES = [
  'As soon as possible',
  'Within 2 weeks',
  '2 – 4 weeks',
  '1 – 2 months',
  'Flexible',
];

interface InquiryFormProps {
  defaultProjectType?: string;
  compact?: boolean;
}

export function InquiryForm({ defaultProjectType = 'Website Development', compact = false }: InquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(
    PROJECT_TYPES.includes(defaultProjectType) ? defaultProjectType : 'Website Development'
  );
  const [description, setDescription] = useState('');
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[4]);
  const [timeline, setTimeline] = useState(TIMELINES[2]);
  const [referenceLink, setReferenceLink] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    if (defaultProjectType && PROJECT_TYPES.includes(defaultProjectType)) {
      setProjectType(defaultProjectType);
    }
  }, [defaultProjectType]);

  const validateClientSide = (): string | null => {
    if (fullName.trim().length < 2) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (phone.trim() && !/^[+\d\s().-]{6,24}$/.test(phone.trim())) {
      return 'Please enter a valid phone number or leave it blank.';
    }
    if (description.trim().length < 15) {
      return 'Please describe your project goals (at least 15 characters).';
    }
    if (referenceLink.trim()) {
      try {
        const parsed = new URL(referenceLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return 'Reference link must start with http:// or https://.';
        }
      } catch {
        return 'Reference link must be a valid URL (e.g. https://example.com).';
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validationError = validateClientSide();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const result = await publicApi.submitInquiry({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        projectType,
        description: description.trim(),
        budgetRange,
        timeline,
        referenceLink: referenceLink.trim(),
      });
      setConfirmation({ id: result.id, message: result.message });
      setFullName('');
      setEmail('');
      setPhone('');
      setDescription('');
      setReferenceLink('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="rounded-2xl bg-[#0C1224] border border-emerald-500/30 p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-display text-xl font-semibold text-white">
              Inquiry Received — Reference #{confirmation.id}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">{confirmation.message}</p>
            <p className="text-xs text-slate-400">
              Project scope, quotation, timeline, and payment terms will be discussed and agreed before work begins.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmation(null)}
          className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium text-white bg-white/10 hover:bg-white/15 transition-colors"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`rounded-2xl bg-[#0C1224] border border-white/[0.08] ${compact ? 'p-6' : 'p-6 sm:p-8'} space-y-5`}
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="inq-name" className="block text-sm font-medium text-slate-200">
            Full Name <span className="text-blue-400">*</span>
          </label>
          <input
            id="inq-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-email" className="block text-sm font-medium text-slate-200">
            Email Address <span className="text-blue-400">*</span>
          </label>
          <input
            id="inq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="inq-phone" className="block text-sm font-medium text-slate-200">
            Phone Number <span className="text-slate-500 text-xs">(optional)</span>
          </label>
          <input
            id="inq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-type" className="block text-sm font-medium text-slate-200">
            Project Type <span className="text-blue-400">*</span>
          </label>
          <select
            id="inq-type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type} className="bg-[#0C1224] text-white">
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="inq-budget" className="block text-sm font-medium text-slate-200">
            Budget Range <span className="text-blue-400">*</span>
          </label>
          <select
            id="inq-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b} className="bg-[#0C1224] text-white">
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-timeline" className="block text-sm font-medium text-slate-200">
            Preferred Timeline <span className="text-blue-400">*</span>
          </label>
          <select
            id="inq-timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {TIMELINES.map((t) => (
              <option key={t} value={t} className="bg-[#0C1224] text-white">
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-ref" className="block text-sm font-medium text-slate-200">
          Reference Link <span className="text-slate-500 text-xs">(optional)</span>
        </label>
        <input
          id="inq-ref"
          type="url"
          value={referenceLink}
          onChange={(e) => setReferenceLink(e.target.value)}
          placeholder="https://example.com"
          className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-desc" className="block text-sm font-medium text-slate-200">
          Project Description <span className="text-blue-400">*</span>
        </label>
        <textarea
          id="inq-desc"
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Share your goals, key features, style references, or deliverables..."
          className="w-full rounded-lg bg-[#070B18] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <p className="text-xs text-slate-400">
          Pricing and timeline are finalized after reviewing your requirements.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Project Inquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

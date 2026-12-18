import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, MapPin, MessageCircle, Navigation, Send } from 'lucide-react';
import { buildWhatsAppEnquiryUrl, KALAA_VASTRA_LOCATION } from '../data/location';

interface ContactSectionProps {
  preselectedInterest?: string;
  preselectedNote?: string;
}

interface FormState {
  name: string;
  contact: string;
  interest: string;
  preferredDate: string;
  message: string;
}

const INTEREST_OPTIONS = [
  'Custom Blouse Design',
  'Little Stars Kids Wear',
  'Bridal Wear & Lehenga',
  'Gowns & Party Wear',
  'Traditional Ethnic Wear',
  'Private Boutique Styling',
];

export function ContactSection({
  preselectedInterest,
  preselectedNote,
}: ContactSectionProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    contact: '',
    interest: preselectedInterest || INTEREST_OPTIONS[0],
    preferredDate: '',
    message: preselectedNote || '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<FormState | null>(null);

  useEffect(() => {
    if (preselectedInterest || preselectedNote) {
      setSubmitted(null);
      setForm((prev) => ({
        ...prev,
        interest: preselectedInterest || prev.interest,
        message: preselectedNote || prev.message,
      }));
    }
  }, [preselectedInterest, preselectedNote]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedContact = form.contact.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name so we can prepare for your inquiry.');
      return;
    }

    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const digitsOnly = trimmedContact.replace(/\D/g, '');
    const looksLikePhone = digitsOnly.length >= 10 && digitsOnly.length <= 15;

    if (!looksLikeEmail && !looksLikePhone) {
      setError('Please provide a valid email address or 10-digit phone number.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          contact: trimmedContact,
          interest: form.interest,
          preferredDate: form.preferredDate,
          message: form.message.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit inquiry right now.');
      }
      setSubmitted({ ...form, name: trimmedName, contact: trimmedContact });
      window.dispatchEvent(new CustomEvent('kv-data-synced'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setForm({
      name: '',
      contact: '',
      interest: INTEREST_OPTIONS[0],
      preferredDate: '',
      message: '',
    });
  };

  return (
    <section
      id="contact"
      className="relative border-t border-[#B8862D]/20 bg-[#F3ECE0] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#6E162B] uppercase">
                Contact &amp; Custom Orders
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-[#24141D] sm:text-5xl [text-wrap:balance]">
                Book Your Bespoke Consultation
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#4A3742]">
                Whether you are planning a custom bridal blouse, tailored Little Stars kids outfit, or a bridal lehenga ensemble, connect with our Vidyagiri studio team in Bagalkote.
              </p>
            </div>

            <div className="mt-10 space-y-5 border-t border-[#B8862D]/25 pt-8 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6E162B]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#24141D]">{KALAA_VASTRA_LOCATION.name}</p>
                  <p className="mt-0.5 text-[#5D4752]">
                    {KALAA_VASTRA_LOCATION.formattedAddress}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={buildWhatsAppEnquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#260F30] px-5 py-2.5 text-xs font-semibold text-[#FAF6EF] transition-colors hover:bg-[#3A164A] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#E5C585]" aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>

                <a
                  href={KALAA_VASTRA_LOCATION.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#6E162B]/35 bg-[#FAF6EF] px-5 py-2.5 text-xs font-semibold text-[#6E162B] transition-colors hover:bg-[#6E162B] hover:text-[#FAF6EF] whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[#B8862D]/30 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7"
          >
            {submitted ? (
              <div className="flex min-h-[360px] flex-col items-start justify-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#B8862D]/35 bg-[#FAF6EF] text-[#6E162B]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-3xl font-semibold text-[#24141D]">
                  Boutique Inquiry Recorded
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#4A3742]">
                  Thank you, <span className="font-semibold text-[#24141D]">{submitted.name}</span>. Your note regarding{' '}
                  <span className="font-semibold text-[#6E162B]">{submitted.interest}</span>
                  {submitted.preferredDate ? ` for ${submitted.preferredDate}` : ''} has been saved. You can also send your design inquiry directly over WhatsApp or launch directions below.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppEnquiryUrl(submitted.interest)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#6E162B] px-5 py-2.5 text-sm font-semibold text-[#FAF6EF] transition-colors hover:bg-[#520F1F] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E5C585]" aria-hidden="true" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#24141D]/20 px-5 py-2.5 text-sm font-medium text-[#24141D] transition-colors hover:bg-[#FAF6EF] whitespace-nowrap"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your Full Name"
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#24141D]/20 bg-[#FAF6EF] px-4 py-2.5 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-method"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Phone or Email
                    </label>
                    <input
                      id="contact-method"
                      type="text"
                      required
                      value={form.contact}
                      onChange={(e) => setForm({ ...form, contact: e.target.value })}
                      placeholder="10-digit mobile or email"
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#24141D]/20 bg-[#FAF6EF] px-4 py-2.5 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-interest"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Collection / Service
                    </label>
                    <select
                      id="contact-interest"
                      value={form.interest}
                      onChange={(e) => setForm({ ...form, interest: e.target.value })}
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#24141D]/20 bg-[#FAF6EF] px-4 py-2.5 text-sm text-[#24141D] focus:border-[#6E162B] focus:outline-none"
                    >
                      {INTEREST_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-date"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Preferred Visit Date (Optional)
                    </label>
                    <input
                      id="contact-date"
                      type="date"
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#24141D]/20 bg-[#FAF6EF] px-4 py-2.5 text-sm text-[#24141D] focus:border-[#6E162B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                  >
                    Design Preferences or Occasion
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your saree fabric, blouse back-neck style, kids outfit sizing, or event date..."
                    className="mt-2 w-full rounded-lg border border-[#24141D]/20 bg-[#FAF6EF] px-4 py-3 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-semibold text-[#6E162B]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#6E162B] px-7 py-3.5 text-sm font-semibold text-[#FAF6EF] transition-colors duration-200 hover:bg-[#520F1F] disabled:opacity-50 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#260F30]"
                >
                  <Send className="h-4 w-4 text-[#E5C585]" aria-hidden="true" />
                  <span>{submitting ? 'Sending Request...' : 'Send Design Inquiry'}</span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

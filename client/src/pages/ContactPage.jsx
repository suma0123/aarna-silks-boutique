import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { GoldFloralDivider, WhatsAppIcon } from '../components/Ornaments.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest, buildWhatsAppUrl } from '../utils/api.js';

export function ContactPage() {
  const { config, showToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Bridal & Saree Enquiry',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSubmitted(true);
      showToast('Enquiry received! Our boutique concierge will contact you soon.', 'success');
      setForm({ name: '', email: '', phone: '', subject: 'Bridal & Saree Enquiry', message: '' });
    } catch (err) {
      showToast(err.message || 'Could not submit your message.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-14 text-center sm:py-16">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Boutique Concierge
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-5xl">
            Contact Aarna Silks
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#6E5644] sm:text-base">
            Reach out for bridal trousseau styling, custom weave enquiries, or prepaid order support.
          </p>
          <GoldFloralDivider className="mt-4" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Contact Details */}
          <div className="space-y-6 rounded-2xl border border-[#E7D8C7] bg-[#72001F] p-7 text-[#FFF8EF] lg:col-span-2">
            <h2 className="font-serif text-2xl font-semibold text-[#E9D3B0]">
              Visit Our Flagship Salon
            </h2>
            <p className="text-sm leading-relaxed text-[#F5E6D3]/85">
              Private trousseau consultations are welcome by appointment or instantly over
              WhatsApp.
            </p>

            <div className="space-y-4 pt-2 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E9D3B0]" />
                <div>
                  <p className="font-medium text-[#E9D3B0]">Address</p>
                  <p className="mt-0.5 text-[#F5E6D3]/90">{config.storeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E9D3B0]" />
                <div>
                  <p className="font-medium text-[#E9D3B0]">Telephone</p>
                  <p className="mt-0.5 text-[#F5E6D3]/90">{config.storePhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E9D3B0]" />
                <div>
                  <p className="font-medium text-[#E9D3B0]">Email</p>
                  <p className="mt-0.5 text-[#F5E6D3]/90">{config.storeEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E9D3B0]" />
                <div>
                  <p className="font-medium text-[#E9D3B0]">Boutique Hours</p>
                  <p className="mt-0.5 text-[#F5E6D3]/90">Mon – Sun: 10:30 AM – 8:30 PM IST</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(config.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1FB858]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Enquiry Form */}
          <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-7 shadow-boutique lg:col-span-3">
            <h2 className="font-serif text-2xl font-semibold text-[#26180F]">
              Send an Enquiry
            </h2>

            {submitted && (
              <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>Thank you! Your message has been logged for our boutique stylists.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Share the saree style, colour preference, or occasion..."
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#72001F] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017] disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

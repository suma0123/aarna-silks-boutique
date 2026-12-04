import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Sparkles } from 'lucide-react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { TrustSection } from '../components/TrustSection.jsx';

export function AboutPage() {
  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-14 text-center sm:py-16">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Our Heritage
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-5xl">
            The House of Aarna Silks
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#6E5644] sm:text-base">
            Celebrating timeless Indian handlooms, royal zari craftsmanship, and quiet luxury.
          </p>
          <GoldFloralDivider className="mt-4" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-boutique lg:col-span-5">
            <img
              src="/images/categories/silk-sarees.webp"
              alt="Handcrafted maroon Kanchipuram silk saree with gold zari"
              className="aspect-[3/4] w-full object-cover object-top"
            />
          </div>

          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#A66A27]">
              <Sparkles className="h-4 w-4" />
              Craftsmanship & Lineage
            </span>
            <h2 className="font-serif text-3xl font-semibold leading-snug text-[#26180F] sm:text-4xl">
              Every Drape Carries the Touch of Master Artisans
            </h2>
            <p className="text-sm leading-relaxed text-[#6E5644] sm:text-base">
              Founded in the heart of Chennai’s heritage silk district, Aarna Silks partners directly
              with weaving clusters across Kanchipuram, Varanasi, Chanderi, and Bengal. Each saree
              is individually inspected for thread tension, pure-look antique gold zari finesse,
              colour depth, and graceful fall before reaching your wardrobe.
            </p>
            <p className="text-sm leading-relaxed text-[#6E5644] sm:text-base">
              To preserve authenticity and guarantee pristine unworn heirlooms for every bride and
              collector, we operate exclusively on a verified prepaid order model with strict
              quality assurance and no returns or exchanges once delivered, subject to applicable
              consumer laws.
            </p>

            <div className="grid gap-4 pt-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-4">
                <Award className="mb-2 h-5 w-5 text-[#A66A27]" />
                <h3 className="font-serif text-base font-semibold text-[#26180F]">
                  Authentic Zari & Silk
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6E5644]">
                  Carefully curated looms featuring temple borders, kadhua brocades, and fine
                  hand-embroidered motifs.
                </p>
              </div>
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-4">
                <Sparkles className="mb-2 h-5 w-5 text-[#A66A27]" />
                <h3 className="font-serif text-base font-semibold text-[#26180F]">
                  Personal Boutique Styling
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6E5644]">
                  Connect directly with our stylists on WhatsApp for closer weave videos, drape
                  advice, and bridal curation.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/sarees"
                className="inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017]"
              >
                <span>Browse Saree Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TrustSection />
    </div>
  );
}

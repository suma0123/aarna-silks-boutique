import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { TrustSection } from '../components/TrustSection.jsx';
import { useStore } from '../context/StoreContext.jsx';

export function CollectionsPage() {
  const { categories } = useStore();

  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-14 text-center sm:py-16">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Heritage Chapters
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-5xl">
            Our Signature Collections
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#6E5644] sm:text-base">
            From pure Kanchipuram temple borders to effortless linen weaves and royal bridal
            brocades, explore every weave curated at Aarna Silks.
          </p>
          <GoldFloralDivider className="mt-4" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/sarees?category=${cat.slug}`}
              className="group grid overflow-hidden rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-boutique transition-all duration-300 hover:-translate-y-1 hover:shadow-boutique-hover sm:grid-cols-5"
            >
              <div className="aspect-[3/4] overflow-hidden bg-[#F4E9DA] sm:col-span-2 sm:aspect-auto sm:h-full">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:col-span-3 sm:p-8">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A66A27]">
                    {cat.productCount || 0} Curated Sarees
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#26180F] group-hover:text-[#72001F] sm:text-3xl">
                    {cat.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#6E5644]">{cat.description}</p>
                </div>

                <div className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#72001F]">
                  <span>Explore {cat.name}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <TrustSection />
    </div>
  );
}

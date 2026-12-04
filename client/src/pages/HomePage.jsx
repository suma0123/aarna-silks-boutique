import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { GoldCornerOrnament, GoldFloralDivider } from '../components/Ornaments.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { TrustSection } from '../components/TrustSection.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest } from '../utils/api.js';

const HERO_SLIDES = [
  {
    id: 1,
    image: '/images/hero/hero-1.webp',
    alt: 'Indian woman wearing a maroon Kanchipuram silk saree with gold zari border and jasmine flowers in a palace courtyard',
    eyebrow: 'AARNA HERITAGE EDIT',
    headline: 'Elegance Woven in Every Thread',
    description:
      'A curated collection of traditional and contemporary sarees for every occasion.',
    ctaLabel: 'SHOP COLLECTION',
    ctaTo: '/collections'
  },
  {
    id: 2,
    image: '/images/hero/hero-2.webp',
    alt: 'Indian bride in crimson and antique gold Banarasi wedding silk saree inside a candlelit heritage palace',
    eyebrow: 'BRIDAL TROUSSEAU',
    headline: 'Royal Silk Heirlooms for Sacred Vows',
    description:
      'Handwoven Banarasi and Kanchipuram bridal weaves adorned with authentic antique gold zari.',
    ctaLabel: 'SHOP COLLECTION',
    ctaTo: '/sarees?category=wedding-collection'
  },
  {
    id: 3,
    image: '/images/hero/hero-3.webp',
    alt: 'Indian woman in warm ivory handloom linen cotton saree with gold border in a sunlit haveli',
    eyebrow: 'HANDLOOM ATELIER',
    headline: 'Graceful Linen & Heirloom Cottons',
    description:
      'Breathable artisanal cotton and flax linen drapes finished with luminous gold selvedge borders.',
    ctaLabel: 'SHOP COLLECTION',
    ctaTo: '/sarees?category=cotton-sarees'
  },
  {
    id: 4,
    image: '/images/hero/hero-4.webp',
    alt: 'Indian woman wearing wine burgundy zardozi embroidered designer saree in heritage marble salon',
    eyebrow: 'COUTURE EMBROIDERY',
    headline: 'Handcrafted Zardozi & Festive Silhouettes',
    description:
      'Fine wine-burgundy silk organza drapes detailed with traditional hand embroidery for celebratory evenings.',
    ctaLabel: 'SHOP COLLECTION',
    ctaTo: '/sarees?category=designer-sarees'
  }
];

export function HomePage() {
  const { categories } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    apiRequest('/api/products?newArrivals=true&limit=4')
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setNewArrivals(data);
        }
      })
      .catch((err) => console.error('Failed to load new arrivals:', err))
      .finally(() => {
        if (mounted) setLoadingProducts(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  function prevSlide() {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function nextSlide() {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  const displayedCategories = categories.slice(0, 4);

  return (
    <div className="animate-fade-slide-up">
      {/* 5. HERO SECTION */}
      <section className="relative h-[520px] w-full overflow-hidden bg-[#26180F] sm:h-[580px] lg:h-[640px]">
        {HERO_SLIDES.map((slide, index) =>
          index === activeSlide ? (
            <div key={slide.id} className="absolute inset-0 z-10 animate-fade-slide-up">
              <img
                src={slide.image}
                alt={slide.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
                className="h-full w-full object-cover object-[76%_15%] sm:object-[78%_18%]"
              />
            {/* Warm Heritage Scrim for left-aligned editorial text contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#18080B]/90 via-[#18080B]/55 to-[#18080B]/20 md:bg-gradient-to-r md:from-[#1B090D]/92 md:via-[#1B090D]/60 md:to-transparent" />
            </div>
          ) : null
        )}

        {/* Traditional Gold Ornamental Corner Decorations */}
        <GoldCornerOrnament className="pointer-events-none absolute left-3 top-3 z-20 hidden h-16 w-16 sm:left-6 sm:top-6 sm:block lg:h-20 lg:w-20" />
        <GoldCornerOrnament className="pointer-events-none absolute bottom-3 right-3 z-20 hidden h-16 w-16 rotate-180 sm:bottom-6 sm:right-6 sm:block lg:h-20 lg:w-20" />

        {/* Left-side Hero Content */}
        <div className="relative z-20 mx-auto flex h-full max-w-7xl items-end px-5 pb-16 sm:items-center sm:px-8 sm:pb-0 lg:px-12">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#E9D3B0]">
              <span className="h-[1px] w-8 bg-[#C99652]" />
              <span>{currentSlide.eyebrow}</span>
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-[1.12] text-[#FFF8EF] drop-shadow-sm sm:text-5xl lg:text-[56px]">
              {currentSlide.headline}
            </h1>

            <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-[#F4E6D3]/95 sm:text-base lg:text-lg">
              {currentSlide.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to={currentSlide.ctaTo}
                className="inline-flex items-center gap-2.5 rounded-md border border-[#C99652]/60 bg-[#72001F] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FFF8EF] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#570017] sm:text-[13px]"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 text-[#E9D3B0]" />
              </Link>
            </div>
          </div>
        </div>

        {/* Left & Right Carousel Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous hero slide"
          className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E9D3B0]/35 bg-[#26180F]/45 text-[#FFF8EF] backdrop-blur-sm transition-all hover:border-[#E9D3B0] hover:bg-[#72001F] sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next hero slide"
          className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E9D3B0]/35 bg-[#26180F]/45 text-[#FFF8EF] backdrop-blur-sm transition-all hover:border-[#E9D3B0] hover:bg-[#72001F] sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Four Slider Indicators */}
        <div
          className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5"
          role="tablist"
          aria-label="Hero slides"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-selected={idx === activeSlide}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeSlide
                  ? 'w-8 bg-[#E9D3B0]'
                  : 'w-2.5 bg-[#FFF8EF]/45 hover:bg-[#FFF8EF]/80'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 6. SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Curated Weaves
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
            Shop by Category
          </h2>
          <GoldFloralDivider className="mt-3" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {displayedCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/sarees?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#E7D8C7] bg-[#26180F] shadow-boutique transition-all duration-300 hover:-translate-y-1 hover:shadow-boutique-hover"
            >
              <img
                src={cat.imageUrl}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Dark Transparent Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#19080C]/90 via-[#19080C]/30 to-transparent transition-opacity duration-300 group-hover:from-[#72001F]/90" />

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 sm:p-5">
                <h3 className="font-serif text-base font-medium text-[#FFF8EF] sm:text-xl">
                  {cat.name}
                </h3>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E9D3B0]/45 bg-[#FFF8EF]/10 text-[#FFF8EF] transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-[#A66A27]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. NEW ARRIVALS SECTION */}
      <section className="heritage-floral-bg border-t border-[#E7D8C7]/70 bg-[#FDF5EA]/60 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
              New Arrivals
            </h2>
            <p className="mt-2 font-sans text-sm text-[#6E5644] sm:text-base">
              Discover our latest saree collections
            </p>
            <GoldFloralDivider className="mt-3" />
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-xl border border-[#E7D8C7] bg-[#F4E9DA]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/sarees"
              className="inline-flex items-center gap-2 rounded-md border border-[#72001F] bg-transparent px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#72001F] transition-all hover:bg-[#72001F] hover:text-[#FFF8EF]"
            >
              <span>View Complete Saree Boutique</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 11. TRUST AND POLICY SECTION */}
      <TrustSection />
    </div>
  );
}

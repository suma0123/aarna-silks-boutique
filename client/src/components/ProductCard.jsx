import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/api.js';

export function ProductCard({ product }) {
  const { toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const imageUrl = product.primaryImage || product.images?.[0]?.url;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-boutique transition-all duration-300 hover:-translate-y-1 hover:shadow-boutique-hover">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4E9DA]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 ${
            wishlisted
              ? 'border-[#72001F] bg-[#72001F] text-[#FFF8EF]'
              : 'border-[#E7D8C7] bg-[#FFFDF8]/90 text-[#26180F] hover:border-[#72001F] hover:text-[#72001F]'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.8} />
        </button>

        {product.stock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#26180F]/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-[#FFF8EF]">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
        <div>
          {product.categoryName && (
            <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#A66A27]">
              {product.categoryName}
            </p>
          )}
          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif text-base font-medium leading-snug text-[#26180F] transition-colors group-hover:text-[#72001F] sm:text-lg">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="price-serif text-lg font-semibold text-[#72001F] sm:text-xl">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="price-serif text-xs text-[#8A7465] line-through sm:text-sm">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-[#72001F] bg-[#72001F] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFF8EF] transition-all duration-200 hover:border-[#570017] hover:bg-[#570017] sm:text-[13px]"
        >
          View Product
        </Link>
      </div>
    </article>
  );
}

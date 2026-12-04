import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShieldOff,
  ShoppingBag,
  Sparkles,
  ZoomIn,
  X
} from 'lucide-react';
import { GoldFloralDivider, WhatsAppIcon } from '../components/Ornaments.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { TrustSection } from '../components/TrustSection.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest, buildWhatsAppUrl, formatINR } from '../utils/api.js';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    config,
    addToCart,
    setCartDrawerOpen,
    toggleWishlist,
    isWishlisted,
    setActiveProductForWhatsApp
  } = useStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxOffset, setLightboxOffset] = useState({ x: 0, y: 0 });
  const lightboxViewportRef = useRef(null);
  const lightboxImageRef = useRef(null);
  const lightboxDragRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setActiveImageIdx(0);
    setQuantity(1);

    apiRequest(`/api/products/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!mounted) return;
        setProduct(data);
        const initialColor = data.availableColors?.[0] || 'Classic';
        setSelectedColor(initialColor);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Could not load saree details.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (product) {
      setActiveProductForWhatsApp({ product, selectedColor });
    }
    return () => setActiveProductForWhatsApp(null);
  }, [product, selectedColor, setActiveProductForWhatsApp]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const body = document.body;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    const previousBodyStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width
    };
    const previousRootOverflow = root.style.overflow;

    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    setLightboxZoom(1);
    setLightboxOffset({ x: 0, y: 0 });

    function handleKeyDown(event) {
      if (event.key === 'Escape') setLightboxOpen(false);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      root.style.overflow = previousRootOverflow;
      Object.assign(body.style, previousBodyStyles);
      window.scrollTo(0, scrollY);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const viewport = lightboxViewportRef.current;
    if (!viewport) return undefined;

    function handleWheel(event) {
      event.preventDefault();
      setLightboxZoom((currentZoom) => {
        const zoom = Math.max(1, Math.min(3, currentZoom + (event.deltaY < 0 ? 0.2 : -0.2)));
        setLightboxOffset((offset) => (zoom === 1 ? { x: 0, y: 0 } : clampLightboxOffset(offset, zoom)));
        return zoom;
      });
    }

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [lightboxOpen]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="aspect-[3/4] animate-pulse rounded-2xl bg-[#F4E9DA] lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#F4E9DA]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#F4E9DA]" />
            <div className="h-32 w-full animate-pulse rounded bg-[#F4E9DA]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#26180F]">Saree Not Found</h1>
        <p className="mt-2 text-sm text-[#6E5644]">{error || 'This piece may have been archived.'}</p>
        <Link
          to="/sarees"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-6 py-3 text-xs font-medium uppercase tracking-widest text-[#FFF8EF]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Return to Sarees</span>
        </Link>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : [];
  const activeImage = images[activeImageIdx] || images[0];
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber, {
    product,
    selectedColor,
    productUrl: typeof window !== 'undefined' ? window.location.href : ''
  });

  function handleAddToCart() {
    if (addToCart(product, quantity, selectedColor)) {
      setCartDrawerOpen(true);
    }
  }

  function handleBuyNow() {
    if (outOfStock) return;
    addToCart(product, quantity, selectedColor);
    setCartDrawerOpen(false);
    navigate('/checkout');
  }

  function clampLightboxOffset(offset, zoom = lightboxZoom) {
    const viewport = lightboxViewportRef.current;
    const image = lightboxImageRef.current;
    if (!viewport || !image) return offset;

    const maxX = Math.max(0, (image.clientWidth * zoom - viewport.clientWidth) / 2);
    const maxY = Math.max(0, (image.clientHeight * zoom - viewport.clientHeight) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, offset.x)),
      y: Math.max(-maxY, Math.min(maxY, offset.y))
    };
  }

  function changeLightboxZoom(nextZoom) {
    const zoom = Math.max(1, Math.min(3, nextZoom));
    setLightboxZoom(zoom);
    setLightboxOffset((offset) => (zoom === 1 ? { x: 0, y: 0 } : clampLightboxOffset(offset, zoom)));
  }

  function handleLightboxPointerDown(event) {
    if (lightboxZoom === 1 || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    lightboxDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: lightboxOffset
    };
  }

  function handleLightboxPointerMove(event) {
    const drag = lightboxDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setLightboxOffset(
      clampLightboxOffset({
        x: drag.startOffset.x + event.clientX - drag.startX,
        y: drag.startOffset.y + event.clientY - drag.startY
      })
    );
  }

  function handleLightboxPointerUp(event) {
    if (lightboxDragRef.current?.pointerId === event.pointerId) {
      lightboxDragRef.current = null;
    }
  }

  return (
    <div className="animate-fade-slide-up">
      {/* Breadcrumb */}
      <div className="border-b border-[#E7D8C7] bg-[#FFFDF8]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-xs text-[#6E5644] sm:px-6 lg:px-8">
          <Link to="/" className="hover:text-[#72001F]">
            Home
          </Link>
          <span>/</span>
          <Link to={`/sarees?category=${product.categorySlug}`} className="hover:text-[#72001F]">
            {product.categoryName || 'Sarees'}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-[#26180F]">{product.name}</span>
        </div>
      </div>

      {/* Product Main Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Product Image Gallery */}
          <div className="lg:col-span-6">
            <div className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E7D8C7] bg-[#F4E9DA] shadow-boutique">
              {activeImage && (
                <img
                  src={activeImage.url}
                  alt={activeImage.alt || product.name}
                  className="h-full w-full cursor-zoom-in object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  onClick={() => setLightboxOpen(true)}
                />
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Enlarge saree photograph"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[#E7D8C7] bg-[#FFFDF8]/90 px-3.5 py-2 text-xs font-medium text-[#26180F] backdrop-blur-sm transition-colors hover:border-[#72001F] hover:text-[#72001F]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>Zoom</span>
              </button>
            </div>

            {/* Multiple Thumbnail Photographs */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View photograph ${idx + 1}`}
                    className={`aspect-[3/4] overflow-hidden rounded-lg border-2 transition-all ${
                      idx === activeImageIdx
                        ? 'border-[#72001F] ring-2 ring-[#A66A27]/30'
                        : 'border-[#E7D8C7] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt || `${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Information & Purchase Actions */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A27]">
                {product.categoryName}
              </span>
              {product.sku && (
                <span className="text-xs text-[#8E7968]">SKU: {product.sku}</span>
              )}
            </div>

            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#26180F] sm:text-4xl">
              {product.name}
            </h1>

            {/* Price & Tax Note */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="price-serif text-3xl font-semibold text-[#72001F]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="price-serif text-lg text-[#8E7968] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-[#6E5644]">(Inclusive of all taxes)</span>
            </div>

            {/* Stock Availability Badge */}
            <div className="mt-4">
              {outOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#72001F]/30 bg-[#72001F]/10 px-3.5 py-1 text-xs font-semibold text-[#72001F]">
                  Out of Stock
                </span>
              ) : product.stock <= 5 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A66A27]/40 bg-[#A66A27]/10 px-3.5 py-1 text-xs font-semibold text-[#8C581D]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Low Stock — Only {product.stock} piece(s) left
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/25 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
                  <Check className="h-3.5 w-3.5" />
                  In Stock ({product.stock} ready to ship)
                </span>
              )}
            </div>

            {/* Description */}
            <p className="mt-5 text-sm leading-relaxed text-[#26180F]/90 sm:text-base">
              {product.description}
            </p>

            {/* Available Colours */}
            {product.availableColors?.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E5644]">
                  Available Colour:{' '}
                  <span className="text-[#26180F]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.availableColors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-lg border px-4 py-2 text-xs font-medium transition-all ${
                          active
                            ? 'border-[#72001F] bg-[#72001F] text-[#FFF8EF] shadow-sm'
                            : 'border-[#E7D8C7] bg-[#FFFDF8] text-[#26180F] hover:border-[#A66A27]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector + Wishlist */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E5644]">
                  Quantity
                </p>
                <div className="inline-flex items-center rounded-lg border border-[#E7D8C7] bg-[#FFFDF8]">
                  <button
                    type="button"
                    disabled={outOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-2.5 text-[#26180F] transition-colors hover:text-[#72001F] disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[40px] text-center text-sm font-semibold text-[#26180F]">
                    {outOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                    className="px-3.5 py-2.5 text-[#26180F] transition-colors hover:text-[#72001F] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="pt-5">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                    wishlisted
                      ? 'border-[#72001F] bg-[#72001F]/10 text-[#72001F]'
                      : 'border-[#E7D8C7] bg-[#FFFDF8] text-[#26180F] hover:border-[#A66A27]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#72001F]' : ''}`} />
                  <span>{wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons: Add to Cart, Buy Now, WhatsApp Enquiry */}
            <div className="mt-7 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#72001F] bg-[#FFFDF8] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#72001F] transition-all hover:bg-[#72001F] hover:text-[#FFF8EF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#72001F] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8EF] shadow-md transition-all hover:bg-[#570017] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>Buy Now (Prepaid)</span>
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#25D366] bg-[#25D366]/10 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#126B35] transition-colors hover:bg-[#25D366] hover:text-white"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp Enquiry for This Saree</span>
              </a>
            </div>

            {/* Prepaid & No Return Policy Notice */}
            <div className="mt-6 grid gap-3 rounded-xl border border-[#E7D8C7] bg-[#FDF5EA] p-4 text-xs text-[#26180F] sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A66A27]" />
                <div>
                  <p className="font-semibold">Prepaid Orders Only</p>
                  <p className="mt-0.5 text-[#6E5644]">No Cash on Delivery. Secure Razorpay online payment.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-[#72001F]" />
                <div>
                  <p className="font-semibold">No Returns or Exchanges</p>
                  <p className="mt-0.5 text-[#6E5644]">Final heirloom sale, subject to applicable consumer laws.</p>
                </div>
              </div>
            </div>

            {/* Fabric & Craftsmanship Details */}
            <div className="mt-7 rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-5">
              <h2 className="font-serif text-lg font-semibold text-[#26180F]">
                Fabric & Craftsmanship Details
              </h2>
              <dl className="mt-4 divide-y divide-[#E7D8C7]/70 text-sm">
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt className="font-medium text-[#6E5644]">Fabric</dt>
                  <dd className="col-span-2 text-[#26180F]">{product.fabricDetails}</dd>
                </div>
                {product.weaveType && (
                  <div className="grid grid-cols-3 gap-2 py-2.5">
                    <dt className="font-medium text-[#6E5644]">Weave</dt>
                    <dd className="col-span-2 text-[#26180F]">{product.weaveType}</dd>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt className="font-medium text-[#6E5644]">Dimensions</dt>
                  <dd className="col-span-2 text-[#26180F]">{product.lengthDetails}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt className="font-medium text-[#6E5644]">Blouse Piece</dt>
                  <dd className="col-span-2 text-[#26180F]">{product.blousePiece}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2.5">
                  <dt className="font-medium text-[#6E5644]">Care</dt>
                  <dd className="col-span-2 text-[#26180F]">{product.careInstructions}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Related Sarees */}
      {product.relatedProducts?.length > 0 && (
        <section className="border-t border-[#E7D8C7] bg-[#FDF5EA]/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#26180F] sm:text-3xl">
                You May Also Adore
              </h2>
              <GoldFloralDivider className="mt-3" />
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {product.relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}

      <TrustSection />

      {/* Lightbox Modal */}
      {lightboxOpen && activeImage && createPortal((
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product photograph"
          className="fixed inset-0 z-50 overflow-hidden bg-[#18080B]/90 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setLightboxOpen(false);
            }}
            aria-label="Close image zoom"
            className="absolute right-5 top-5 z-10 rounded-full bg-[#FFF8EF]/15 p-2 text-[#FFF8EF] hover:bg-[#72001F]"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            ref={lightboxViewportRef}
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
            style={{ touchAction: 'none' }}
            onClick={(event) => event.stopPropagation()}
          >
            <img
              ref={lightboxImageRef}
              src={activeImage.url}
              alt={activeImage.alt || product.name}
              draggable="false"
              className={`max-h-[85vh] max-w-[90vw] select-none rounded-xl object-contain shadow-2xl ${
                lightboxZoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
              style={{
                transform: `translate(${lightboxOffset.x}px, ${lightboxOffset.y}px) scale(${lightboxZoom})`,
                touchAction: 'none'
              }}
              onDoubleClick={() => changeLightboxZoom(lightboxZoom === 1 ? 2 : 1)}
              onPointerDown={handleLightboxPointerDown}
              onPointerMove={handleLightboxPointerMove}
              onPointerUp={handleLightboxPointerUp}
              onPointerCancel={handleLightboxPointerUp}
            />
          </div>
          <div
            className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#FFF8EF]/15 px-3 py-2 text-[#FFF8EF] backdrop-blur-sm"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => changeLightboxZoom(lightboxZoom - 0.5)}
              aria-label="Zoom out"
              className="rounded-full p-1 hover:bg-[#FFF8EF]/20 disabled:opacity-40"
              disabled={lightboxZoom === 1}
            >
              <Minus className="h-5 w-5" />
            </button>
            <span className="min-w-12 text-center text-sm tabular-nums">{Math.round(lightboxZoom * 100)}%</span>
            <button
              type="button"
              onClick={() => changeLightboxZoom(lightboxZoom + 0.5)}
              aria-label="Zoom in"
              className="rounded-full p-1 hover:bg-[#FFF8EF]/20 disabled:opacity-40"
              disabled={lightboxZoom === 3}
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => changeLightboxZoom(1)}
              aria-label="Reset image zoom"
              className="rounded-full px-2 py-1 text-xs hover:bg-[#FFF8EF]/20"
            >
              Reset
            </button>
          </div>
        </div>
      ), document.body)}
    </div>
  );
}

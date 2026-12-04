import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShieldOff,
  ShoppingBag,
  Star,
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
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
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
    setReviews([]);
    setReviewLoading(true);
    setReviewSummary({ averageRating: 0, totalReviews: 0 });
    setReviewLoadError('');
    setReviewError('');
    setReviewMessage('');

    apiRequest(`/api/products/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!mounted) return;
        setProduct(data);
        const initialColor = data.availableColors?.[0] || 'Classic';
        setSelectedColor(initialColor);
        apiRequest(`/api/products/${data.id}/reviews`)
          .then((reviewData) => {
            if (!mounted) return;
            setReviews(reviewData.reviews || []);
            setReviewSummary({
              averageRating: Number(reviewData.averageRating) || 0,
              totalReviews: Number(reviewData.totalReviews) || 0
            });
            setReviewLoading(false);
          })
          .catch((err) => {
            if (mounted) {
              setReviewLoadError(err.message || 'Could not load reviews.');
              setReviewLoading(false);
            }
          });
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
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const imageCount = product?.images?.length || 0;
        if (imageCount > 1) {
          event.preventDefault();
          setActiveImageIdx((current) =>
            (current + (event.key === 'ArrowRight' ? 1 : -1) + imageCount) % imageCount
          );
          setLightboxZoom(1);
          setLightboxOffset({ x: 0, y: 0 });
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      root.style.overflow = previousRootOverflow;
      Object.assign(body.style, previousBodyStyles);
      window.scrollTo(0, scrollY);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, product]);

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

  function selectLightboxImage(index) {
    setActiveImageIdx(index);
    setLightboxZoom(1);
    setLightboxOffset({ x: 0, y: 0 });
    lightboxDragRef.current = null;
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

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setReviewError('');
    setReviewMessage('');
    setReviewSubmitting(true);

    try {
      const data = await apiRequest(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          name: reviewName,
          rating: reviewRating,
          comment: reviewComment
        })
      });
      setReviews((current) => [data.review, ...current]);
      setReviewSummary((current) => ({
        totalReviews: current.totalReviews + 1,
        averageRating:
          (current.averageRating * current.totalReviews + data.review.rating) /
          (current.totalReviews + 1)
      }));
      setReviewName('');
      setReviewComment('');
      setReviewRating(5);
      setReviewError('');
      setReviewMessage('Thanks for sharing your review.');
    } catch (err) {
      setReviewError(err.message || 'Could not submit your review.');
    } finally {
      setReviewSubmitting(false);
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

      <section className="border-t border-[#E7D8C7] bg-[#FFFDF8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66A27]">
              Customer stories
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#26180F] sm:text-3xl">
              Reviews for {product.name}
            </h2>
            <GoldFloralDivider className="mt-3" />
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
            <div>
              <div className="flex items-center gap-4 rounded-xl border border-[#E7D8C7] bg-[#FDF5EA] p-5">
                <div className="text-center">
                  <p className="font-serif text-4xl font-semibold text-[#72001F]">
                    {reviewSummary.totalReviews ? reviewSummary.averageRating.toFixed(1) : '—'}
                  </p>
                  <div className="mt-1 flex justify-center" aria-label={`${reviewSummary.averageRating.toFixed(1)} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          reviewSummary.averageRating >= star
                            ? 'fill-[#A66A27] text-[#A66A27]'
                            : 'text-[#D7C6B3]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="border-l border-[#E7D8C7] pl-4 text-sm text-[#6E5644]">
                  <p className="font-semibold text-[#26180F]">
                    {reviewSummary.totalReviews} {reviewSummary.totalReviews === 1 ? 'review' : 'reviews'}
                  </p>
                  <p>Share your experience with this saree.</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {reviewLoading ? (
                  <p className="text-sm text-[#6E5644]">Loading reviews...</p>
                ) : reviewLoadError ? (
                  <p role="alert" className="text-sm text-[#72001F]">{reviewLoadError}</p>
                ) : reviews.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D7C6B3] p-6 text-center">
                    <p className="font-serif text-lg font-semibold text-[#26180F]">No reviews yet</p>
                    <p className="mt-1 text-sm text-[#6E5644]">Be the first to share what you think.</p>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <article key={review.id} className="rounded-xl border border-[#E7D8C7] bg-white p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-[#26180F]">{review.name}</h3>
                          <div className="mt-1 flex" aria-label={`${review.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3.5 w-3.5 ${
                                  star <= review.rating
                                    ? 'fill-[#A66A27] text-[#A66A27]'
                                    : 'text-[#D7C6B3]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <time className="text-xs text-[#8E7968]">
                          {new Date(`${review.createdAt.replace(' ', 'T')}Z`).toLocaleDateString()}
                        </time>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#6E5644]">
                        {review.comment}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="h-fit rounded-xl border border-[#E7D8C7] bg-[#FDF5EA]/70 p-5 sm:p-6"
            >
              <h3 className="font-serif text-xl font-semibold text-[#26180F]">Write a review</h3>
              <p className="mt-1 text-sm text-[#6E5644]">Tell other customers about your experience.</p>

              <label className="mt-5 block text-xs font-semibold uppercase tracking-wider text-[#6E5644]">
                Your rating
              </label>
              <div className="mt-2 flex gap-1" role="group" aria-label="Choose a rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    aria-pressed={reviewRating === star}
                    className="rounded p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#A66A27]"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= reviewRating
                          ? 'fill-[#A66A27] text-[#A66A27]'
                          : 'text-[#D7C6B3]'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <label htmlFor="review-name" className="mt-4 block text-xs font-semibold uppercase tracking-wider text-[#6E5644]">
                Name
              </label>
              <input
                id="review-name"
                required
                minLength={2}
                maxLength={80}
                value={reviewName}
                onChange={(event) => setReviewName(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E7D8C7] bg-white px-3.5 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
              />

              <label htmlFor="review-comment" className="mt-4 block text-xs font-semibold uppercase tracking-wider text-[#6E5644]">
                Your review
              </label>
              <textarea
                id="review-comment"
                required
                minLength={5}
                maxLength={1000}
                rows={4}
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                className="mt-1.5 w-full resize-y rounded-lg border border-[#E7D8C7] bg-white px-3.5 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
              />

              {reviewError && <p role="alert" className="mt-3 text-sm text-[#72001F]">{reviewError}</p>}
              {reviewMessage && <p role="status" className="mt-3 text-sm text-emerald-800">{reviewMessage}</p>}
              <button
                type="submit"
                disabled={reviewSubmitting || reviewLoading}
                className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#72001F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF8EF] transition-colors hover:bg-[#570017] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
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
          <div className="absolute left-5 top-5 z-10 rounded-full bg-[#18080B]/60 px-3 py-1.5 text-sm text-[#FFF8EF]">
            {activeImageIdx + 1} / {images.length}
          </div>
          {images.length > 1 && (
            <div
              className="absolute left-1/2 top-5 z-10 flex max-w-[65vw] -translate-x-1/2 gap-2 overflow-x-auto rounded-xl bg-[#18080B]/60 p-2"
              onClick={(event) => event.stopPropagation()}
            >
              {images.map((image, index) => (
                <button
                  key={image.id || index}
                  type="button"
                  onClick={() => selectLightboxImage(index)}
                  aria-label={`View photo ${index + 1} of ${images.length}`}
                  aria-current={index === activeImageIdx ? 'true' : undefined}
                  className={`h-14 w-11 shrink-0 overflow-hidden rounded border-2 ${
                    index === activeImageIdx ? 'border-[#E9D3B0]' : 'border-transparent opacity-70'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={image.alt || `${product.name} thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  selectLightboxImage((activeImageIdx - 1 + images.length) % images.length);
                }}
                aria-label="View previous photo"
                className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#FFF8EF]/20 p-2 text-[#FFF8EF] backdrop-blur-sm hover:bg-[#72001F] sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  selectLightboxImage((activeImageIdx + 1) % images.length);
                }}
                aria-label="View next photo"
                className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#FFF8EF]/20 p-2 text-[#FFF8EF] backdrop-blur-sm hover:bg-[#72001F] sm:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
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

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShieldCheck, ShieldOff, ShoppingBag, Trash2 } from 'lucide-react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/api.js';

export function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart, wishlist } = useStore();

  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-12 text-center">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
            Your Shopping Bag
          </h1>
          <p className="mt-2 text-sm text-[#6E5644]">
            Review your chosen drapes prior to secure prepaid checkout
          </p>
          <GoldFloralDivider className="mt-3" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {cart.length === 0 ? (
          <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] px-6 py-16 text-center shadow-boutique">
            <ShoppingBag className="mx-auto h-12 w-12 text-[#A66A27]" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#26180F]">
              Your shopping bag is currently empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6E5644]">
              Browse our curated Kanchipuram silks, cotton weaves, bridal brocades, and designer
              embroidered sarees.
            </p>
            <Link
              to="/sarees"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#72001F] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017]"
            >
              <span>Shop Sarees</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Cart Item List */}
            <div className="space-y-4 lg:col-span-8">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="flex flex-col gap-4 rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-32 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E7D8C7] bg-[#F4E9DA]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-serif text-lg font-medium text-[#26180F] hover:text-[#72001F]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-[#6E5644]">
                        Colour: <span className="font-medium text-[#26180F]">{item.selectedColor}</span>
                      </p>
                      <p className="price-serif mt-1 text-sm font-semibold text-[#72001F]">
                        {formatINR(item.price)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      <div className="inline-flex items-center rounded-lg border border-[#E7D8C7] bg-[#FFF8EF]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-3 py-2 text-[#26180F] hover:text-[#72001F]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-3 py-2 text-[#26180F] hover:text-[#72001F]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="price-serif text-lg font-semibold text-[#72001F]">
                          {formatINR(item.price * item.quantity)}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedColor)}
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#8E7968] hover:text-[#72001F]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique">
                <h2 className="font-serif text-xl font-semibold text-[#26180F]">
                  Order Summary
                </h2>

                <div className="mt-5 space-y-3 border-b border-[#E7D8C7] pb-4 text-sm">
                  <div className="flex justify-between text-[#6E5644]">
                    <span>Subtotal</span>
                    <span className="price-serif font-medium text-[#26180F]">
                      {formatINR(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6E5644]">
                    <span>Insured Boutique Shipping</span>
                    <span className="font-semibold text-[#A66A27]">Complimentary</span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <span className="font-serif text-lg font-medium text-[#26180F]">
                    Prepaid Total
                  </span>
                  <span className="price-serif text-2xl font-semibold text-[#72001F]">
                    {formatINR(cartSubtotal)}
                  </span>
                </div>

                <div className="mt-5 space-y-2.5 rounded-xl border border-[#E7D8C7] bg-[#FDF5EA] p-4 text-xs text-[#26180F]">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A66A27]" />
                    <span>Prepaid online payment only. No Cash on Delivery.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-[#72001F]" />
                    <span>
                      No returns or exchanges once delivered, subject to applicable consumer laws.
                    </span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#72001F] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017]"
                >
                  <span>Proceed to Prepaid Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        )}

        {/* Saved Wishlist Preview */}
        {wishlist.length > 0 && (
          <div className="mt-14 border-t border-[#E7D8C7] pt-10">
            <h2 className="font-serif text-2xl font-semibold text-[#26180F]">
              Saved in Your Wishlist ({wishlist.length})
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {wishlist.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-3 transition-shadow hover:shadow-boutique"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#F4E9DA]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2.5 truncate font-serif text-sm font-medium text-[#26180F]">
                    {item.name}
                  </p>
                  <p className="price-serif text-sm font-semibold text-[#72001F]">
                    {formatINR(item.price)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

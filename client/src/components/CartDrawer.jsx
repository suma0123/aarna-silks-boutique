import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/api.js';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart
  } = useStore();
  const navigate = useNavigate();

  if (!cartDrawerOpen) return null;

  function goTo(path) {
    setCartDrawerOpen(false);
    navigate(path);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#26180F]/55 backdrop-blur-[2px] transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E7D8C7] bg-[#FFF8EF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E7D8C7] bg-[#FFFDF8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#72001F]" />
            <h2 className="font-serif text-lg font-semibold text-[#26180F]">
              Shopping Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="rounded-full p-1.5 text-[#26180F] transition-colors hover:bg-[#F3E6D6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Prepaid Reminder Strip */}
        <div className="flex items-center justify-center gap-2 border-b border-[#E7D8C7] bg-[#72001F]/5 px-4 py-2 text-[11px] font-medium tracking-wider text-[#72001F]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#A66A27]" />
          <span>ONLINE PREPAID ORDERS ONLY • NO COD • NO RETURNS</span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#E7D8C7] bg-[#FFFDF8] text-[#A66A27]">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
              </div>
              <p className="font-serif text-xl text-[#26180F]">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#6E5644]">
                Explore our handcrafted Kanchipuram silks, cotton weaves, and bridal sarees.
              </p>
              <button
                type="button"
                onClick={() => goTo('/sarees')}
                className="mt-6 rounded-lg bg-[#72001F] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FFF8EF] transition-colors hover:bg-[#570017]"
              >
                Explore Sarees
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedColor}`}
                  className="flex gap-3.5 rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] p-3 shadow-sm"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E7D8C7] bg-[#F4E9DA]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="font-serif text-sm font-medium text-[#26180F] hover:text-[#72001F]"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedColor)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#8E7968] transition-colors hover:text-[#72001F]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-[#7C6555]">
                        Colour: <span className="font-medium text-[#26180F]">{item.selectedColor}</span>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#E7D8C7] bg-[#FFF8EF]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-2 py-1 text-[#26180F] hover:text-[#72001F]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-[#26180F]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.selectedColor, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-2 py-1 text-[#26180F] hover:text-[#72001F]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="price-serif text-sm font-semibold text-[#72001F]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="border-t border-[#E7D8C7] bg-[#FFFDF8] p-5">
            <div className="mb-1 flex items-center justify-between text-sm text-[#6E5644]">
              <span>Complimentary Insured Shipping</span>
              <span className="font-medium text-[#A66A27]">FREE</span>
            </div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-serif text-base font-medium text-[#26180F]">Prepaid Total</span>
              <span className="price-serif text-xl font-semibold text-[#72001F]">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="mb-4 text-[11px] leading-relaxed text-[#6E5644]">
              Final sale policy: Prepaid orders only. No returns or exchanges once delivered,
              subject to applicable consumer laws.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => goTo('/cart')}
                className="rounded-lg border border-[#A66A27] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#26180F] transition-colors hover:bg-[#F9EFE2]"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => goTo('/checkout')}
                className="rounded-lg bg-[#72001F] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#FFF8EF] transition-colors hover:bg-[#570017]"
              >
                Prepaid Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

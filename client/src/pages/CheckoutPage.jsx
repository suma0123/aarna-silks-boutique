import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
  ShieldOff,
  XCircle
} from 'lucide-react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest, formatINR } from '../utils/api.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const { cart, cartSubtotal, config, clearCart, showToast } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    state: '',
    pincode: '',
    notes: ''
  });
  const [acknowledgedPolicy, setAcknowledgedPolicy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Active payment session state (for Razorpay Sandbox modal or failure recovery)
  const [sandboxModal, setSandboxModal] = useState(null);
  const [paymentStatusMsg, setPaymentStatusMsg] = useState(null);
  const [verifying, setVerifying] = useState(false);

  if (cart.length === 0 && !sandboxModal) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#26180F]">
          Your Shopping Bag is Empty
        </h1>
        <p className="mt-2 text-sm text-[#6E5644]">
          Select a saree before proceeding to prepaid checkout.
        </p>
        <Link
          to="/sarees"
          className="mt-6 inline-flex rounded-lg bg-[#72001F] px-6 py-3 text-xs font-medium uppercase tracking-widest text-[#FFF8EF]"
        >
          Browse Sarees
        </Link>
      </div>
    );
  }

  async function verifyAndCompleteOrder(orderId, rpPayload) {
    setVerifying(true);
    setErrorMessage('');
    try {
      const result = await apiRequest('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({
          orderId,
          razorpay_order_id: rpPayload.razorpay_order_id,
          razorpay_payment_id: rpPayload.razorpay_payment_id,
          razorpay_signature: rpPayload.razorpay_signature
        })
      });

      if (result.verified && result.order?.paymentStatus === 'PAID') {
        clearCart();
        setSandboxModal(null);
        showToast('Prepaid payment verified! Order confirmed.', 'success');
        navigate(`/order-confirmation/${result.order.orderNumber}`);
      } else {
        setErrorMessage('Payment could not be verified by server. Order remains unpaid.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Server payment verification failed.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    setPaymentStatusMsg(null);

    if (!acknowledgedPolicy) {
      setErrorMessage(
        'Please confirm that you understand this is a prepaid-only boutique with no returns or exchanges.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        paymentMethod: 'PREPAID_ONLINE',
        acknowledgedNoReturnPolicy: true,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          selectedColor: item.selectedColor
        }))
      };

      const data = await apiRequest('/api/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const { order, paymentSession } = data;

      if (paymentSession.gatewayMode === 'RAZORPAY_LIVE_OR_TEST') {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Unable to load Razorpay Checkout script. Please check your connection.');
        }

        const rzp = new window.Razorpay({
          key: paymentSession.keyId,
          amount: paymentSession.amountPaise,
          currency: paymentSession.currency,
          name: config.storeName || 'Aarna Silks',
          description: `Prepaid Order ${order.orderNumber}`,
          order_id: paymentSession.razorpayOrderId,
          prefill: paymentSession.prefill,
          theme: { color: '#72001F' },
          handler: async (response) => {
            await verifyAndCompleteOrder(order.id, response);
          },
          modal: {
            ondismiss: async () => {
              await apiRequest('/api/payments/mark-failed', {
                method: 'POST',
                body: JSON.stringify({ orderId: order.id, reason: 'Cancelled by customer' })
              }).catch(() => {});
              setPaymentStatusMsg({
                type: 'FAILED',
                text: `Payment for order ${order.orderNumber} was cancelled before completion. Status: UNPAID.`
              });
            }
          }
        });

        rzp.on('payment.failed', async () => {
          await apiRequest('/api/payments/mark-failed', {
            method: 'POST',
            body: JSON.stringify({ orderId: order.id, reason: 'Razorpay payment failed' })
          }).catch(() => {});
          setPaymentStatusMsg({
            type: 'FAILED',
            text: `Payment failed at Razorpay gateway for ${order.orderNumber}. Please retry prepaid checkout.`
          });
        });

        rzp.open();
      } else {
        // Open Server-Verified Sandbox Payment Gateway Modal
        setSandboxModal({ order, paymentSession });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to initialize prepaid checkout.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSandboxAction(outcome) {
    if (!sandboxModal) return;
    setVerifying(true);
    setErrorMessage('');

    try {
      const challenge = await apiRequest('/api/payments/sandbox-authorize', {
        method: 'POST',
        body: JSON.stringify({
          orderId: sandboxModal.order.id,
          outcome
        })
      });

      if (challenge.outcome === 'FAILED') {
        setSandboxModal(null);
        setPaymentStatusMsg({
          type: 'FAILED',
          text: `Payment Status: FAILED for Order ${sandboxModal.order.orderNumber}. No amount captured.`
        });
        showToast('Simulated payment declined. Order marked FAILED.', 'error');
        return;
      }

      // Send cryptographically signed Razorpay payload to /api/payments/verify
      await verifyAndCompleteOrder(sandboxModal.order.id, challenge);
    } catch (err) {
      setErrorMessage(err.message || 'Sandbox verification error.');
    } finally {
      setVerifying(false);
    }
  }

  const shippingFee = Number(config.shippingFee || 0);
  const totalAmount = cartSubtotal + shippingFee;

  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-10 text-center">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Verified Prepaid Checkout
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
            Complete Your Order
          </h1>
          <GoldFloralDivider className="mt-3" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {errorMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#72001F]/30 bg-[#72001F]/10 p-4 text-sm text-[#72001F]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {paymentStatusMsg && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#72001F]" />
            <span>{paymentStatusMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleCheckoutSubmit} className="grid gap-8 lg:grid-cols-12">
          {/* Shipping Details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique">
              <h2 className="font-serif text-xl font-semibold text-[#26180F]">
                1. Delivery & Contact Information
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                    placeholder="Ananya Krishnan"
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
                    value={form.customerEmail}
                    onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))}
                    placeholder="ananya@example.com"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.customerPhone}
                    onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Complete Shipping Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.shippingAddress}
                    onChange={(e) => setForm((f) => ({ ...f, shippingAddress: e.target.value }))}
                    placeholder="House / Flat No., Street, Landmark"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="Chennai"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                    placeholder="Tamil Nadu"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    6-Digit PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                    placeholder="600017"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6E5644]">
                    Delivery Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Gift wrap / timing request"
                    className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] px-4 py-2.5 text-sm text-[#26180F] focus:border-[#A66A27] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 2. Prepaid Payment Method & Policy */}
            <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique">
              <h2 className="font-serif text-xl font-semibold text-[#26180F]">
                2. Payment Method (Online Prepaid Only)
              </h2>

              <div className="mt-4 space-y-3">
                {/* Active Prepaid Option */}
                <div className="flex items-start gap-3 rounded-xl border-2 border-[#72001F] bg-[#FFF8EF] p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#72001F]" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-serif text-base font-semibold text-[#26180F]">
                        Razorpay Secure Prepaid Payment (UPI / Cards / NetBanking)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#72001F] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFF8EF]">
                        <LockKeyhole className="h-3 w-3" />
                        Verified Gateway
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E5644]">
                      Orders are confirmed strictly after server-side cryptographic signature
                      verification with the payment gateway.
                      {!config.razorpayConfigured && config.sandboxModeAvailable && (
                        <span className="ml-1 font-medium text-[#A66A27]">
                          (Running in Razorpay Sandbox Test Mode until live merchant keys are added
                          to .env.)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Disabled COD Notice */}
                <div className="flex items-center justify-between rounded-xl border border-dashed border-[#E7D8C7] bg-[#FAF3EA]/60 p-4 opacity-70">
                  <div className="flex items-center gap-3">
                    <ShieldOff className="h-5 w-5 text-[#8E7968]" />
                    <div>
                      <p className="text-sm font-medium text-[#6E5644] line-through">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-xs text-[#8E7968]">
                        Not available — Aarna Silks accepts prepaid online orders only.
                      </p>
                    </div>
                  </div>
                  <span className="rounded bg-[#E7D8C7] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E5644]">
                    Disabled
                  </span>
                </div>
              </div>

              {/* Mandatory No Returns / No Exchanges Consent */}
              <div className="mt-5 rounded-xl border border-[#72001F]/25 bg-[#72001F]/[0.04] p-4">
                <div className="flex items-start gap-3">
                  <input
                    id="ack-policy"
                    type="checkbox"
                    checked={acknowledgedPolicy}
                    onChange={(e) => setAcknowledgedPolicy(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#72001F] text-[#72001F] focus:ring-[#72001F]"
                  />
                  <label htmlFor="ack-policy" className="cursor-pointer text-xs leading-relaxed text-[#26180F]">
                    <span className="font-semibold text-[#72001F]">
                      Required Policy Acknowledgment:
                    </span>{' '}
                    I understand this is an online <strong>Prepaid Order Only</strong> (no Cash on
                    Delivery) and that Aarna Silks follows a strict{' '}
                    <strong>No Returns or No Exchanges</strong> policy once delivered, subject to
                    applicable consumer laws.{' '}
                    <Link to="/policies/returns" className="underline hover:text-[#72001F]">
                      Read Policy
                    </Link>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique">
              <h2 className="font-serif text-xl font-semibold text-[#26180F]">
                Bag Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
              </h2>

              <ul className="mt-5 max-h-80 space-y-3.5 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.selectedColor}`}
                    className="flex items-center gap-3 border-b border-[#E7D8C7]/60 pb-3.5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-14 shrink-0 rounded-md border border-[#E7D8C7] object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-sm font-medium text-[#26180F]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6E5644]">
                        {item.selectedColor} × {item.quantity}
                      </p>
                    </div>
                    <span className="price-serif text-sm font-semibold text-[#72001F]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2 border-b border-[#E7D8C7] pb-4 text-sm">
                <div className="flex justify-between text-[#6E5644]">
                  <span>Subtotal</span>
                  <span className="price-serif">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#6E5644]">
                  <span>Insured Shipping</span>
                  <span className="font-semibold text-[#A66A27]">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-serif text-lg font-medium text-[#26180F]">
                  Total Prepaid Payable
                </span>
                <span className="price-serif text-2xl font-semibold text-[#72001F]">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || verifying}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#72001F] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8EF] shadow-lg transition-colors hover:bg-[#570017] disabled:opacity-60"
              >
                <CreditCard className="h-4 w-4 text-[#E9D3B0]" />
                <span>
                  {submitting
                    ? 'Initializing Secure Gateway...'
                    : `Pay ${formatINR(totalAmount)} Now`}
                </span>
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#6E5644]">
                <ShieldCheck className="h-4 w-4 text-[#A66A27]" />
                <span>Secured by Razorpay Prepaid Verification</span>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Razorpay Server-Verified Sandbox Gateway Modal */}
      {sandboxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18080B]/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] shadow-2xl">
            <div className="bg-[#72001F] px-6 py-5 text-[#FFF8EF]">
              <div className="flex items-center justify-between">
                <span className="font-serif text-lg font-semibold">Aarna Silks • Razorpay</span>
                <span className="rounded bg-[#E9D3B0]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E9D3B0]">
                  Test Sandbox
                </span>
              </div>
              <p className="mt-1 text-xs text-[#F5E6D3]/80">
                Order {sandboxModal.order.orderNumber} • Gateway ID:{' '}
                {sandboxModal.paymentSession.razorpayOrderId}
              </p>
              <div className="price-serif mt-3 text-3xl font-semibold">
                {formatINR(sandboxModal.order.totalAmount)}
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-xl border border-[#E7D8C7] bg-[#FFF8EF] p-4 text-xs leading-relaxed text-[#6E5644]">
                <strong className="text-[#26180F]">Server Signature Verification Active:</strong>{' '}
                Authorizing here requests a server-generated HMAC-SHA256 payment signature which
                must pass <code className="font-mono text-[#72001F]">/api/payments/verify</code>{' '}
                before the order transitions to <strong>PAID</strong>.
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleSandboxAction('SUCCESS')}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#72001F] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF8EF] transition-colors hover:bg-[#570017] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4 text-[#E9D3B0]" />
                  <span>
                    {verifying ? 'Verifying Signature...' : 'Authorize & Verify Prepaid Payment'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleSandboxAction('FAILED')}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E7D8C7] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#72001F] transition-colors hover:bg-[#FAF0ED] disabled:opacity-60"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Simulate Declined / Failed Payment</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

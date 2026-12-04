import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, ShieldCheck, XCircle } from 'lucide-react';
import { GoldFloralDivider, WhatsAppIcon } from '../components/Ornaments.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { apiRequest, buildWhatsAppUrl, formatINR } from '../utils/api.js';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { config } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiRequest(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then((data) => {
        if (mounted) setOrder(data);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Could not locate order.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#6E5644]">
        Verifying your order status...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#26180F]">Order Not Found</h1>
        <p className="mt-2 text-sm text-[#6E5644]">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-[#72001F] px-6 py-3 text-xs font-medium uppercase tracking-widest text-[#FFF8EF]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const isPaid = order.paymentStatus === 'PAID' && order.signatureVerified;
  const isFailed = order.paymentStatus === 'FAILED';

  const whatsappHelp = buildWhatsAppUrl(config.whatsappNumber, {
    customMessage: `Namaste Aarna Silks,\nI have a question regarding my prepaid order ${order.orderNumber} (${formatINR(order.totalAmount)}).`
  });

  return (
    <div className="animate-fade-slide-up mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique sm:p-10">
        {/* Verification Status Banner */}
        <div className="text-center">
          {isPaid ? (
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
          ) : isFailed ? (
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#72001F]/10 text-[#72001F]">
              <XCircle className="h-9 w-9" />
            </div>
          ) : (
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-[#A66A27]">
              <Clock className="h-9 w-9" />
            </div>
          )}

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A66A27]">
            {isPaid
              ? 'Prepaid Payment Verified'
              : isFailed
              ? 'Payment Declined'
              : 'Awaiting Gateway Verification'}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
            {isPaid
              ? 'Thank You for Your Order'
              : isFailed
              ? 'Payment Not Completed'
              : 'Order Payment Pending'}
          </h1>
          <p className="mt-2 text-sm text-[#6E5644]">
            Order Reference: <strong className="text-[#26180F]">{order.orderNumber}</strong>
          </p>
          <GoldFloralDivider className="mt-4" />
        </div>

        {/* Status Grid */}
        <div className="mt-8 grid gap-4 rounded-xl border border-[#E7D8C7] bg-[#FFF8EF] p-5 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#6E5644]">Payment Status</p>
            <p
              className={`mt-1 font-semibold ${
                isPaid ? 'text-emerald-700' : isFailed ? 'text-[#72001F]' : 'text-[#A66A27]'
              }`}
            >
              {order.paymentStatus}
              {order.signatureVerified ? ' (Verified)' : ''}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#6E5644]">Order Status</p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#26180F]">
              <PackageCheck className="h-4 w-4 text-[#A66A27]" />
              {order.orderStatus}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#6E5644]">Payment Method</p>
            <p className="mt-1 font-semibold text-[#26180F]">Prepaid Online Only</p>
          </div>
        </div>

        {/* Razorpay Verification IDs */}
        <div className="mt-4 rounded-xl border border-[#E7D8C7]/80 bg-[#FDF5EA]/60 px-5 py-3 text-xs text-[#6E5644]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Gateway Order ID:{' '}
              <code className="font-mono text-[#26180F]">{order.razorpayOrderId || '—'}</code>
            </span>
            <span>
              Payment ID:{' '}
              <code className="font-mono text-[#26180F]">{order.razorpayPaymentId || '—'}</code>
            </span>
          </div>
        </div>

        {/* Line Items */}
        <div className="mt-8">
          <h2 className="font-serif text-lg font-semibold text-[#26180F]">Ordered Sarees</h2>
          <ul className="mt-3 divide-y divide-[#E7D8C7]">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3.5">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="h-16 w-14 rounded-md border border-[#E7D8C7] object-cover object-top"
                />
                <div className="flex-1">
                  <p className="font-serif text-base font-medium text-[#26180F]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-[#6E5644]">
                    Colour: {item.selectedColor} • Qty: {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
                <span className="price-serif text-base font-semibold text-[#72001F]">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between border-t border-[#E7D8C7] pt-4">
            <span className="font-serif text-lg font-medium text-[#26180F]">
              Total Prepaid Amount
            </span>
            <span className="price-serif text-2xl font-semibold text-[#72001F]">
              {formatINR(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Delivery Info */}
        <div className="mt-8 grid gap-6 border-t border-[#E7D8C7] pt-6 sm:grid-cols-2">
          <div className="text-sm">
            <h3 className="font-serif text-base font-semibold text-[#26180F]">
              Shipping Destination
            </h3>
            <p className="mt-2 font-medium text-[#26180F]">{order.customerName}</p>
            <p className="text-[#6E5644]">{order.shippingAddress}</p>
            <p className="text-[#6E5644]">
              {order.city}, {order.state} – {order.pincode}
            </p>
            <p className="mt-1 text-xs text-[#6E5644]">
              {order.customerPhone} • {order.customerEmail}
            </p>
          </div>

          <div className="rounded-xl border border-[#E7D8C7] bg-[#FFF8EF] p-4 text-xs leading-relaxed text-[#6E5644]">
            <div className="flex items-center gap-2 font-semibold text-[#26180F]">
              <ShieldCheck className="h-4 w-4 text-[#A66A27]" />
              <span>Boutique Policy Notice</span>
            </div>
            <p className="mt-1.5">
              Prepaid orders only • No returns or exchanges once delivered, subject to applicable
              consumer laws.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/sarees"
            className="rounded-lg bg-[#72001F] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFF8EF] transition-colors hover:bg-[#570017]"
          >
            Continue Shopping
          </Link>
          <a
            href={whatsappHelp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#25D366] bg-[#25D366]/10 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#126B35] transition-colors hover:bg-[#25D366] hover:text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp Order Support</span>
          </a>
        </div>
      </div>
    </div>
  );
}

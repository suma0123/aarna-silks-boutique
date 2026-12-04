import React from 'react';
import { GoldFloralDivider } from '../components/Ornaments.jsx';
import { useStore } from '../context/StoreContext.jsx';

const POLICY_DOCS = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you browse or place a prepaid order with Aarna Silks, we collect only the contact, billing, and shipping details required to fulfill and verify your purchase (such as name, email, phone number, and delivery address).'
      },
      {
        heading: 'Payment Security',
        body: 'All online payments are processed exclusively through verified prepaid payment gateways (such as Razorpay). Aarna Silks does not store full credit/debit card numbers or UPI PINs on our servers.'
      },
      {
        heading: 'Data Protection',
        body: 'Customer records are never sold or shared with third-party marketers. For privacy requests, contact our boutique concierge directly.'
      }
    ]
  },
  shipping: {
    title: 'Shipping Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: 'Prepaid Dispatch Only',
        body: 'We ship orders only after successful online prepaid payment verification. Cash on Delivery (COD) is not offered.'
      },
      {
        heading: 'Processing & Transit Timeline',
        body: 'In-stock sarees undergo thorough loom & zari inspection before insured dispatch within 1–2 business days. Pan-India express delivery typically completes within 3–6 business days.'
      },
      {
        heading: 'Tamper-Proof Packaging',
        body: 'Every saree is wrapped in protective muslin/tissue and sealed inside tamper-evident boutique boxes.'
      }
    ]
  },
  terms: {
    title: 'Terms and Conditions',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: 'Handloom Craftsmanship Variations',
        body: 'Our silk, linen, and hand-embroidered sarees are crafted by master artisans. Minor weave slubs or subtle artisanal colour nuances are hallmarks of genuine craftsmanship rather than defects.'
      },
      {
        heading: 'Prepaid Billing & Pricing',
        body: 'All prices are listed in Indian Rupees (₹). Orders are confirmed solely after cryptographic verification of prepaid payment by our server.'
      },
      {
        heading: 'Governing Law',
        body: 'All terms operate subject to applicable consumer protection laws in India.'
      }
    ]
  },
  returns: {
    title: 'Return and Exchange Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: 'Strict No Returns & No Exchanges Policy',
        body: 'Due to the delicate heirloom nature of pure silks, zari brocades, and hand-embroidered couture sarees, all sales at Aarna Silks are final. We do not accept returns, refunds, or exchanges once an order has been dispatched and delivered.'
      },
      {
        heading: 'Consumer Law Exception & Quality Inspection',
        body: 'Every piece undergoes multi-point verification before dispatch. This No Returns / No Exchanges policy applies strictly except where relief is mandated under applicable consumer protection laws (such as verified transit damage or wrong item shipped reported with an unedited parcel-opening video within 24 hours of delivery).'
      },
      {
        heading: 'Pre-Purchase Assistance',
        body: 'Before completing prepaid checkout, please feel free to reach out on WhatsApp for closer fabric drapes, daylight colour previews, and blouse measurement guidance.'
      }
    ]
  }
};

export function PolicyPage({ type = 'returns' }) {
  const { config } = useStore();
  const doc = POLICY_DOCS[type] || POLICY_DOCS.returns;

  return (
    <div className="animate-fade-slide-up">
      <section className="border-b border-[#E7D8C7] bg-[#FDF5EA] py-12 text-center sm:py-16">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#A66A27]">
            Aarna Silks Policies
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26180F] sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-2 text-xs text-[#6E5644]">{doc.updated}</p>
          <GoldFloralDivider className="mt-4" />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="space-y-8 rounded-2xl border border-[#E7D8C7] bg-[#FFFDF8] p-6 shadow-boutique sm:p-10">
          {doc.sections.map((sec) => (
            <div key={sec.heading}>
              <h2 className="font-serif text-xl font-semibold text-[#72001F]">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#26180F]/90 sm:text-base">
                {sec.body}
              </p>
            </div>
          ))}

          <div className="border-t border-[#E7D8C7] pt-5 text-xs text-[#6E5644]">
            Questions? Reach our concierge at <span className="font-medium">{config.storeEmail}</span>{' '}
            or <span className="font-medium">{config.storePhone}</span>.
          </div>
        </div>
      </section>
    </div>
  );
}

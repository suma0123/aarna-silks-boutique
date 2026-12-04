import React from 'react';
import { LockKeyhole, MessageCircle, ShieldCheck, ShieldOff } from 'lucide-react';

const HIGHLIGHTS = [
  {
    title: 'Prepaid Orders Only',
    subtitle: 'No Cash on Delivery across all heirloom weaves',
    icon: ShieldCheck
  },
  {
    title: 'Secure Online Payment',
    subtitle: '256-bit encrypted Razorpay prepaid checkout',
    icon: LockKeyhole
  },
  {
    title: 'Easy WhatsApp Order',
    subtitle: 'Direct concierge styling & instant enquiry',
    icon: MessageCircle
  },
  {
    title: 'No Returns or Exchanges',
    subtitle: 'Final boutique sale, subject to applicable consumer laws',
    icon: ShieldOff
  }
];

export function TrustSection() {
  return (
    <section className="border-y border-[#E7D8C7] bg-[#F9EFE2]/70 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col items-center rounded-xl border border-[#E7D8C7] bg-[#FFFDF8] px-5 py-7 text-center shadow-boutique transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#A66A27]/40 bg-[#FFF8EF] text-[#A66A27]">
                  <Icon className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-base font-semibold text-[#26180F]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E5644] sm:text-[13px]">
                  {item.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

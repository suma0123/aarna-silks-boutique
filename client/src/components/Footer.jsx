import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppUrl } from '../utils/api.js';
import { FooterFloralBorder, LotusLogo, WhatsAppIcon } from './Ornaments.jsx';

export function Footer() {
  const { config } = useStore();
  const whatsappLink = buildWhatsAppUrl(config.whatsappNumber);

  return (
    <footer className="bg-[#72001F] text-[#FFF8EF]">
      <FooterFloralBorder />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & About */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <LotusLogo variant="footer" className="h-11 w-11" />
              <div>
                <div className="font-serif text-xl font-semibold tracking-[0.14em] text-[#FFF8EF]">
                  AARNA SILKS
                </div>
                <div className="text-[10px] uppercase tracking-[0.26em] text-[#E9D3B0]">
                  Traditional Saree Boutique
                </div>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#F5E6D3]/85">
              Rooted in India’s timeless handloom heritage, Aarna Silks curates authentic
              Kanchipuram silks, artisan cottons, bridal weaves, and bespoke embroidered sarees
              crafted for generations.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Aarna Silks on WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E9D3B0]/40 bg-[#5F0019] text-[#E9D3B0] transition-colors hover:border-[#E9D3B0] hover:bg-[#A66A27] hover:text-[#FFF8EF]"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
              <a
                href={`https://instagram.com/${String(config.instagramHandle || 'aarnasilks').replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aarna Silks on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E9D3B0]/40 bg-[#5F0019] text-[#E9D3B0] transition-colors hover:border-[#E9D3B0] hover:bg-[#A66A27] hover:text-[#FFF8EF]"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#E9D3B0]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5E6D3]/90">
              <li>
                <Link to="/" className="transition-colors hover:text-[#E9D3B0]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/sarees" className="transition-colors hover:text-[#E9D3B0]">
                  All Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections" className="transition-colors hover:text-[#E9D3B0]">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/new-arrivals" className="transition-colors hover:text-[#E9D3B0]">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#E9D3B0]">
                  Our Heritage
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#E9D3B0]">
                  Contact Boutique
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Store Policies */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#E9D3B0]">
              Boutique Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5E6D3]/90">
              <li>
                <Link to="/policies/privacy" className="transition-colors hover:text-[#E9D3B0]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="transition-colors hover:text-[#E9D3B0]">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="transition-colors hover:text-[#E9D3B0]">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="transition-colors hover:text-[#E9D3B0]">
                  Return and Exchange Policy
                </Link>
              </li>
            </ul>
            <div className="mt-5 rounded-lg border border-[#E9D3B0]/30 bg-[#5F0019]/70 p-3 text-xs leading-relaxed text-[#E9D3B0]">
              All orders are strictly prepaid online. No returns or exchanges once delivered,
              subject to applicable consumer laws.
            </div>
          </div>

          {/* Column 4: Contact Details */}
          <div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-[#E9D3B0]">
              Boutique Concierge
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F5E6D3]/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E9D3B0]" />
                <span>{config.storeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E9D3B0]" />
                <span>{config.storePhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E9D3B0]" />
                <a href={`mailto:${config.storeEmail}`} className="hover:text-[#E9D3B0]">
                  {config.storeEmail}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#E9D3B0]/50 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-[#FFF8EF] transition-colors hover:bg-[#A66A27]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#4ADE80]" />
                  <span>WhatsApp Concierge</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Policy Announcement Strip */}
      <div className="border-t border-[#A66A27]/40 bg-[#570017] px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center text-xs text-[#E9D3B0] sm:flex-row sm:text-left">
          <span className="font-medium tracking-[0.14em] uppercase">
            {config.footerAnnouncement || 'Prepaid orders only • No returns or exchanges'}
          </span>
          <span className="text-[#F5E6D3]/75">
            © {new Date().getFullYear()} Aarna Silks. Handcrafted Indian Heritage.
          </span>
        </div>
      </div>
    </footer>
  );
}

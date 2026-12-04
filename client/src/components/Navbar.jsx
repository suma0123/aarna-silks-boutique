import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShieldCheck, ShoppingBag, UserCheck, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { LotusLogo } from './Ornaments.jsx';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Sarees', to: '/sarees' },
  { label: 'Collections', to: '/collections' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' }
];

export function Navbar() {
  const { config, cartCount, setCartDrawerOpen, searchOpen, setSearchOpen } = useStore();
  const { admin } = useAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/sarees?search=${encodeURIComponent(trimmed)}` : '/sarees');
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Announcement Bar */}
      <div className="w-full bg-[#72001F] px-3 py-2 text-[#FFF8EF]">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center text-[11px] font-medium tracking-[0.18em] sm:text-xs">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E2B872]" strokeWidth={1.8} />
          <span>{config.announcementText || 'PREPAID ORDERS ONLY  •  SECURE CHECKOUT'}</span>
        </div>
      </div>

      {/* Main Cream Header */}
      <div className="border-b border-[#E7D8C7] bg-[#FFF8EF]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Toggle + Lotus Logo & Brand Name */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7D8C7] text-[#26180F] transition-colors hover:border-[#A66A27] hover:text-[#72001F] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/" className="group flex items-center gap-2.5 sm:gap-3">
              <LotusLogo
                variant="header"
                className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
              />
              <div className="flex flex-col">
                <span className="font-serif text-lg font-semibold tracking-[0.14em] text-[#26180F] sm:text-xl">
                  AARNA SILKS
                </span>
                <span className="hidden text-[9px] font-medium uppercase tracking-[0.28em] text-[#A66A27] sm:block">
                  Heritage Saree House
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links (Lato Medium) */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 font-sans text-sm font-medium tracking-wide transition-colors ${
                    isActive ? 'text-[#72001F]' : 'text-[#26180F] hover:text-[#72001F]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#A66A27]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search Icon, Shopping Bag Icon, Admin Login Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search sarees"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#26180F] transition-colors hover:bg-[#F3E6D6] hover:text-[#72001F]"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#26180F] transition-colors hover:bg-[#F3E6D6] hover:text-[#72001F]"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#72001F] px-1 text-[10px] font-bold text-[#FFF8EF]">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to={admin ? '/admin' : '/admin/login'}
              className="hidden items-center gap-1.5 rounded-md border border-[#72001F] px-3.5 py-2 text-xs font-medium tracking-wider text-[#72001F] transition-all hover:bg-[#72001F] hover:text-[#FFF8EF] sm:inline-flex"
            >
              {admin && <UserCheck className="h-3.5 w-3.5" />}
              <span>{admin ? 'Admin Panel' : 'Admin Login'}</span>
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E7D8C7] bg-[#FFFDF8] px-4 py-3 sm:px-6">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-3xl items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A66A27]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Kanchipuram silk, linen cotton, bridal saree, zardozi..."
                  autoFocus
                  className="w-full rounded-lg border border-[#E7D8C7] bg-[#FFF8EF] py-2.5 pl-10 pr-4 text-sm text-[#26180F] placeholder:text-[#8E7968] focus:border-[#A66A27] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#72001F] px-5 py-2.5 text-xs font-medium uppercase tracking-widest text-[#FFF8EF] transition-colors hover:bg-[#570017]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-lg border border-[#E7D8C7] p-2.5 text-[#26180F] hover:border-[#A66A27]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E7D8C7] bg-[#FFF8EF] px-4 py-4 lg:hidden">
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 font-sans text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#72001F] text-[#FFF8EF]'
                        : 'text-[#26180F] hover:bg-[#F3E6D6]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2">
                <Link
                  to={admin ? '/admin' : '/admin/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#72001F] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[#72001F]"
                >
                  {admin ? 'Admin Panel' : 'Admin Login'}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

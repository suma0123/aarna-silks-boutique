import React from 'react';

export function LotusLogo({ variant = 'header', className = 'w-10 h-10' }) {
  const primary = variant === 'footer' ? '#E9D3B0' : '#A66A27';
  const accent = variant === 'footer' ? '#FFF8EF' : '#72001F';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer delicate heritage halo */}
      <circle cx="32" cy="32" r="29" stroke={primary} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
      {/* Center tall lotus petal */}
      <path
        d="M32 10C26 19 25 29 32 40C39 29 38 19 32 10Z"
        stroke={accent}
        strokeWidth="1.8"
        fill={primary}
        fillOpacity="0.22"
      />
      {/* Inner left & right lotus petals */}
      <path
        d="M32 40C22 36 16 27 17 17C24 20 29 28 32 40Z"
        stroke={primary}
        strokeWidth="1.7"
        fill={accent}
        fillOpacity="0.14"
      />
      <path
        d="M32 40C42 36 48 27 47 17C40 20 35 28 32 40Z"
        stroke={primary}
        strokeWidth="1.7"
        fill={accent}
        fillOpacity="0.14"
      />
      {/* Outer wide petals */}
      <path
        d="M31 41C19 42 11 36 9 28C16 29 24 33 31 41Z"
        stroke={primary}
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M33 41C45 42 53 36 55 28C48 29 40 33 33 41Z"
        stroke={primary}
        strokeWidth="1.5"
        fill="none"
      />
      {/* Base stem & traditional water curl */}
      <path
        d="M16 46C22 44 27 46 32 46C37 46 42 44 48 46"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="51" r="2" fill={primary} />
    </svg>
  );
}

export function GoldFloralDivider({ className = '', tone = 'gold' }) {
  const stroke = tone === 'cream' ? '#E9D3B0' : '#A66A27';
  const accent = tone === 'cream' ? '#FFF8EF' : '#72001F';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-[1px] w-12 sm:w-20" style={{ backgroundColor: stroke, opacity: 0.65 }} />
      <svg width="46" height="20" viewBox="0 0 46 20" fill="none">
        <path
          d="M23 2C20.5 6.5 20.5 11.5 23 16C25.5 11.5 25.5 6.5 23 2Z"
          stroke={stroke}
          strokeWidth="1.3"
          fill={accent}
          fillOpacity="0.2"
        />
        <path
          d="M23 15C18 13.5 14 10 13 6C17.5 6.8 21 10 23 15Z"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M23 15C28 13.5 32 10 33 6C28.5 6.8 25 10 23 15Z"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <circle cx="6" cy="11" r="1.5" fill={stroke} />
        <circle cx="40" cy="11" r="1.5" fill={stroke} />
      </svg>
      <span className="h-[1px] w-12 sm:w-20" style={{ backgroundColor: stroke, opacity: 0.65 }} />
    </div>
  );
}

export function GoldCornerOrnament({ className = '' }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 76V22C4 12.0589 12.0589 4 22 4H76" stroke="#C99652" strokeWidth="1.4" opacity="0.7" />
      <path d="M12 68V26C12 18.268 18.268 12 26 12H68" stroke="#E9D3B0" strokeWidth="0.9" opacity="0.55" />
      <path
        d="M16 16C22 14 28 18 28 24C22 26 16 22 16 16Z"
        stroke="#C99652"
        strokeWidth="1.2"
        fill="#A66A27"
        fillOpacity="0.25"
      />
      <circle cx="28" cy="12" r="2" fill="#E9D3B0" />
      <circle cx="12" cy="28" r="2" fill="#E9D3B0" />
    </svg>
  );
}

export function FooterFloralBorder() {
  return (
    <div className="w-full overflow-hidden border-b border-[#A66A27]/35 bg-[#5F0019]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2 text-[#E9D3B0]/85">
        {Array.from({ length: 7 }).map((_, idx) => (
          <svg
            key={idx}
            width="92"
            height="18"
            viewBox="0 0 92 18"
            fill="none"
            className="shrink-0"
          >
            <path d="M2 9H32" stroke="#C99652" strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M60 9H90" stroke="#C99652" strokeWidth="0.9" strokeOpacity="0.7" />
            <path
              d="M46 2C43.5 6 43.5 12 46 16C48.5 12 48.5 6 46 2Z"
              stroke="#E9D3B0"
              strokeWidth="1.1"
            />
            <path
              d="M46 13C41.5 11.5 38 8.5 37.5 5C41.5 5.8 44.5 8.5 46 13Z"
              stroke="#C99652"
              strokeWidth="1"
            />
            <path
              d="M46 13C50.5 11.5 54 8.5 54.5 5C50.5 5.8 47.5 8.5 46 13Z"
              stroke="#C99652"
              strokeWidth="1"
            />
            <circle cx="26" cy="9" r="1.4" fill="#C99652" />
            <circle cx="66" cy="9" r="1.4" fill="#C99652" />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16 3C8.82 3 3 8.82 3 16c0 2.46.69 4.86 1.99 6.94L3.4 28.6l5.82-1.53A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.16 0-4.27-.58-6.11-1.68l-.44-.26-3.45.91.92-3.36-.28-.45A10.58 10.58 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62zm5.81-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

import { VEBEX_LOGO_URL } from '../constants/catalog';

export function VebexBrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span className="relative h-8 w-8 overflow-hidden rounded-lg bg-[#12141B] shrink-0">
        <img
          src={VEBEX_LOGO_URL}
          alt="vebex loqosu"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top scale-[1.55] translate-y-[10%]"
        />
      </span>
      {!compact && (
        <span className="font-display text-xl font-bold tracking-tight text-white">
          vebex
        </span>
      )}
    </span>
  );
}

export function GumroadLogoMark() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FF90E8] shrink-0">
        <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
          <path
            d="M18.2 7.2c-6 0-10.6 4.7-10.6 10.8 0 6 4.6 10.8 10.8 10.8 5.2 0 9.4-3.3 10.1-8.5H18.4v4h5.6c-.7 2.2-2.6 3.5-5.6 3.5-3.7 0-6.2-2.7-6.2-6.8 0-4.2 2.5-6.9 6.2-6.9 2.6 0 4.3 1.2 5.1 3l4-1.6c-1.4-3.4-4.7-5.3-9.3-5.3z"
            fill="#111111"
          />
        </svg>
      </div>
      <div className="text-left">
        <span className="block font-display text-2xl font-bold tracking-tight text-white">
          Gumroad
        </span>
        <span className="block text-sm text-[#9BA3B8]">
          Qlobal onlayn ödəniş və satış sistemi
        </span>
      </div>
    </div>
  );
}

export function SpaceShipLogoMark() {
  return (
    <div className="inline-flex items-center gap-3.5">
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="11" fill="#0B1B3F" />
        <path
          d="M24 9c6.8 5.2 10 12.1 10 19.2L29.5 34l-3.3-3.1H21.8L18.5 34 14 28.2C14 21.1 17.2 14.2 24 9z"
          fill="#3B82F6"
        />
        <path d="M24 14.2c2.2 2.6 3.4 5.9 3.4 9.3h-6.8c0-3.4 1.2-6.7 3.4-9.3z" fill="#E0F2FE" />
        <path d="M21.4 33.8L24 39.5l2.6-5.7h-5.2z" fill="#22D3EE" />
      </svg>
      <div className="text-left">
        <span className="block font-display text-2xl font-bold tracking-tight text-white">
          Spaceship
        </span>
        <span className="block text-xs text-[#9BA3B8]">
          Domen qeydiyyatı və axtarış optimizasiyası
        </span>
      </div>
    </div>
  );
}

export function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.86 9.86 0 0 0 4.75 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.14h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.69 8.22-8.23 8.22zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.17-.48-.29z" />
    </svg>
  );
}

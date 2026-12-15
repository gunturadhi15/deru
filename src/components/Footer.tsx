import { Lock } from 'lucide-react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';

interface FooterProps {
  onOpenAdmin: () => void;
  hasFloatingCart?: boolean;
}

export function Footer({ onOpenAdmin, hasFloatingCart = false }: FooterProps) {
  return (
    <footer
      className={`hero-atmosphere relative overflow-hidden text-[#F3E9D2] ${
        hasFloatingCart ? 'pb-24 sm:pb-20' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="artisan-grain pointer-events-none absolute inset-0"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F3E9D2]/15 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <img
              src={ASSETS_PATHS.logo}
              alt="Logo Gerai Deru"
              className="h-11 w-11 shrink-0 object-contain drop-shadow-xs"
            />
            <div>
              <p className="text-base font-bold text-[#FFFDF7]">
                {STORE_INFO.name}
              </p>
              <p className="text-sm text-[#F3E9D2]/85">
                {STORE_INFO.taglineLead}{' '}
                <span className="font-serif-accent text-base text-[#FFFDF7]">
                  {STORE_INFO.taglineAccent}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#F3E9D2]/70">
                {STORE_INFO.hoursLabel} · Denpasar Timur, Bali
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <a
              href="#menu"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/85 hover:bg-[#F3E9D2]/10 hover:text-[#FFFDF7]"
            >
              Menu
            </a>
            <a
              href="#paket-acara"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/85 hover:bg-[#F3E9D2]/10 hover:text-[#FFFDF7]"
            >
              Paket acara
            </a>
            <a
              href="#pesanan"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/85 hover:bg-[#F3E9D2]/10 hover:text-[#FFFDF7]"
            >
              Pesanan
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#F3E9D2]/25 bg-[#F3E9D2]/8 px-3.5 py-1.5 text-[#F3E9D2] hover:bg-[#F3E9D2]/16"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dashboard Admin</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-xs text-[#F3E9D2]/65">
          {STORE_INFO.address} · WhatsApp {STORE_INFO.whatsappDisplay}
        </p>
      </div>
    </footer>
  );
}

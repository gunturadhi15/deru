import { Lock } from 'lucide-react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import { useLanguage } from '../i18n/useLanguage';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#1F2B18] text-[#F3E9D2]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F3E9D2]/14 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <img
              src={ASSETS_PATHS.logo}
              alt="Logo Gerai Deru"
              className="h-10 w-10 shrink-0 object-contain"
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
              <p className="mt-1 text-xs text-[#F3E9D2]/65">
                {t.hero.hoursDaily} · {t.footer.baliLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <a
              href="#menu"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/80 transition-colors hover:text-[#FFFDF7]"
            >
              {t.nav.menu}
            </a>
            <a
              href="#paket-acara"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/80 transition-colors hover:text-[#FFFDF7]"
            >
              {t.nav.packages}
            </a>
            <a
              href="#pesanan"
              className="rounded-full px-3 py-1.5 text-[#F3E9D2]/80 transition-colors hover:text-[#FFFDF7]"
            >
              {t.nav.order}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#F3E9D2]/25 px-3.5 py-1.5 text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.footer.adminBtn}</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-xs text-[#F3E9D2]/60">
          {STORE_INFO.address} · WhatsApp {STORE_INFO.whatsappDisplay}
        </p>
      </div>
    </footer>
  );
}

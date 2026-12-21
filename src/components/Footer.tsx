import {
  ASSETS_PATHS,
  sanitizeSafeUrl,
  type StoreSettingsRow,
} from '../shared';
import { ExternalLink, Lock } from 'lucide-react';
import { useLanguage } from '../i18n/useLanguage';
import { formatStoreHoursLabel } from '../utils/storeDisplay';

interface FooterProps {
  storeSettings: StoreSettingsRow;
}

export function Footer({ storeSettings }: FooterProps) {
  const { lang, t } = useLanguage();
  const adminUrl = sanitizeSafeUrl(
    import.meta.env.VITE_ADMIN_URL as string | undefined,
    { allowRelative: true, autoHttps: true },
  );
  const instagramUrl = sanitizeSafeUrl(storeSettings.sosmed.instagram, {
    autoHttps: true,
  });
  const tiktokUrl = sanitizeSafeUrl(storeSettings.sosmed.tiktok, {
    autoHttps: true,
  });

  const hoursLabel = formatStoreHoursLabel(
    lang,
    storeSettings,
    t.hero.hoursDaily,
  );
  const taglineMatch = storeSettings.tagline.match(/^(.*\band\s+)(.+)$/i);

  return (
    <footer className="bg-[#1F2B18] text-[#F3E9D2]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F3E9D2]/14 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <img
              src={ASSETS_PATHS.logo}
              alt={`Logo ${storeSettings.nama}`}
              className="h-10 w-10 shrink-0 object-contain"
            />
            <div>
              <p className="text-base font-bold text-[#FFFDF7]">
                {storeSettings.nama}
              </p>
              <p className="text-sm text-[#F3E9D2]/85">
                {taglineMatch ? (
                  <>
                    {taglineMatch[1]}
                    <span className="font-serif-accent text-base text-[#FFFDF7]">
                      {taglineMatch[2]}
                    </span>
                  </>
                ) : (
                  storeSettings.tagline
                )}
              </p>
              <p className="mt-1 text-xs text-[#F3E9D2]/65">
                {hoursLabel} · {t.footer.baliLabel}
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

            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[#F3E9D2]/80 hover:text-[#FFFDF7]"
              >
                <span>Instagram</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : null}

            {tiktokUrl ? (
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[#F3E9D2]/80 hover:text-[#FFFDF7]"
              >
                <span>TikTok</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : null}

            {adminUrl ? (
              <a
                href={adminUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#F3E9D2]/25 px-3.5 py-1.5 text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.footer.adminBtn}</span>
              </a>
            ) : null}
          </div>
        </div>

        <p className="mt-6 text-xs text-[#F3E9D2]/60">
          {storeSettings.alamat} · WhatsApp {storeSettings.whatsapp}
        </p>
      </div>
    </footer>
  );
}

import {
  ASSETS_PATHS,
  sanitizeSafeUrl,
  type BannerRow,
  type StoreSettingsRow,
  type StoreWitaStatus,
} from '../shared';
import { AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n/useLanguage';
import { EASE_EDITORIAL } from '../utils/motionTokens';
import {
  formatStoreHoursLabel,
  resolveStoreStatusText,
} from '../utils/storeDisplay';

interface HeroSectionProps {
  storeSettings: StoreSettingsRow;
  storeStatus: StoreWitaStatus;
  banners: BannerRow[];
}

export function HeroSection({
  storeSettings,
  storeStatus,
  banners,
}: HeroSectionProps) {
  const { lang, t } = useLanguage();
  const statusLabel = resolveStoreStatusText(storeStatus, {
    openNow: t.hero.openNow,
    closedNow: t.hero.closedNow,
  });
  const hoursText = formatStoreHoursLabel(lang, storeSettings, t.hero.hoursDaily);

  const taglineMatch = storeSettings.tagline.match(/^(.*\band\s+)(.+)$/i);

  return (
    <>
      {storeSettings.tutup_sementara ? (
        <div
          role="status"
          className="border-b border-[#7A4A2B]/25 bg-[#F3E9D2] px-4 py-2.5 text-center text-xs font-semibold text-[#7A4A2B]"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {storeSettings.pesan_tutup_sementara ||
                'Gerai sedang tutup sementara. Silakan cek lagi nanti.'}
            </span>
          </span>
        </div>
      ) : null}

      <section id="beranda" className="bg-[#1F2B18] text-[#F3E9D2]">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  ease: EASE_EDITORIAL,
                  delay: 0.04,
                }}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#F3E9D2]/85"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    storeStatus.isOpen ? 'bg-[#86B362]' : 'bg-[#C7A98E]'
                  }`}
                  aria-hidden="true"
                />
                <span>{statusLabel}</span>
                <span className="text-[#F3E9D2]/40">·</span>
                <span className="tabular-nums text-[#F3E9D2]/75">
                  {storeStatus.currentWitaTime}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  ease: EASE_EDITORIAL,
                  delay: 0.1,
                }}
                className="mt-4 text-3xl leading-[1.08] font-bold tracking-tight text-[#FFFDF7] sm:text-5xl lg:text-[3.35rem]"
              >
                {storeSettings.nama}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  ease: EASE_EDITORIAL,
                  delay: 0.16,
                }}
                className="mt-3 text-xl font-normal text-[#F3E9D2]/90 sm:text-2xl"
              >
                {taglineMatch ? (
                  <>
                    {taglineMatch[1]}
                    <span className="font-serif-accent text-3xl text-[#FFFDF7] sm:text-[2.15rem]">
                      {taglineMatch[2]}
                    </span>
                  </>
                ) : (
                  storeSettings.tagline
                )}
              </motion.p>

              {storeSettings.teks_sambutan ? (
                <p className="mt-3 text-sm text-[#F3E9D2]/75">
                  {storeSettings.teks_sambutan}
                </p>
              ) : null}

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  ease: EASE_EDITORIAL,
                  delay: 0.22,
                }}
                className="mt-6 border-t border-[#F3E9D2]/15 pt-5 text-sm leading-relaxed text-[#F3E9D2]/80"
              >
                <p>{hoursText}</p>
                <p className="mt-1 text-[#F3E9D2]/70">{storeSettings.alamat}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  ease: EASE_EDITORIAL,
                  delay: 0.28,
                }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <a
                  href="#menu"
                  className="btn-press inline-flex items-center justify-center rounded-full bg-[#4C6B32] px-6 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                >
                  {t.hero.viewMenu}
                </a>
                <a
                  href="#paket-acara"
                  className="btn-press inline-flex items-center justify-center rounded-full border border-[#F3E9D2]/30 px-6 py-3 text-sm font-semibold text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
                >
                  {t.hero.calculatePackage}
                </a>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.75,
                ease: EASE_EDITORIAL,
                delay: 0.14,
              }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-3xl border border-[#F3E9D2]/15 bg-[#F3E9D2]">
                <motion.img
                  initial={{ scale: 1.04 }}
                  animate={{ scale: 1 }}
                  transition={{
                    duration: 0.9,
                    ease: EASE_EDITORIAL,
                    delay: 0.14,
                  }}
                  src={ASSETS_PATHS.hero}
                  alt="Dua gelas minuman Gerai Deru: Matcha dan Coffee"
                  className="aspect-[3/2] w-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {banners.length > 0 ? (
        <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {banners.map((banner) => {
              const card = (
                <div className="editorial-card editorial-card-hover flex items-center gap-4 overflow-hidden rounded-3xl p-3">
                  <img
                    src={banner.gambar_url || ASSETS_PATHS.menuPlaceholder}
                    alt={banner.judul}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = 'true';
                        img.src = ASSETS_PATHS.menuPlaceholder;
                      }
                    }}
                    className="h-20 w-28 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4C6B32]">
                      Info & Promo
                    </span>
                    <p className="mt-0.5 text-sm font-bold text-[#24301F]">
                      {banner.judul}
                    </p>
                  </div>
                </div>
              );
              const safeHref = sanitizeSafeUrl(banner.tautan, {
                allowRelative: true,
                autoHttps: true,
              });
              if (!safeHref) return <div key={banner.id}>{card}</div>;
              const isExternal = /^https?:\/\//i.test(safeHref);
              return (
                <a
                  key={banner.id}
                  href={safeHref}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                >
                  {card}
                </a>
              );
            })}
          </div>
        </section>
      ) : null}
    </>
  );
}

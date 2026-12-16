import { motion } from 'motion/react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import { useLanguage } from '../i18n/useLanguage';
import { EASE_EDITORIAL } from '../utils/motionTokens';
import type { StoreWitaStatus } from '../utils/storeHours';

interface HeroSectionProps {
  storeStatus: StoreWitaStatus;
}

export function HeroSection({ storeStatus }: HeroSectionProps) {
  const { t } = useLanguage();
  const statusLabel = storeStatus.isOpen ? t.hero.openNow : t.hero.closedNow;

  return (
    <section
      id="beranda"
      className="bg-[#1F2B18] text-[#F3E9D2]"
    >
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Kolom kiri: tipografi editorial tenang & hirarki jernih */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL, delay: 0.04 }}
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
              transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay: 0.1 }}
              className="mt-4 text-3xl leading-[1.08] font-bold tracking-tight text-[#FFFDF7] sm:text-5xl lg:text-[3.35rem]"
            >
              {STORE_INFO.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay: 0.16 }}
              className="mt-3 text-xl font-normal text-[#F3E9D2]/90 sm:text-2xl"
            >
              {STORE_INFO.taglineLead}{' '}
              <span className="font-serif-accent text-3xl text-[#FFFDF7] sm:text-[2.15rem]">
                {STORE_INFO.taglineAccent}
              </span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay: 0.22 }}
              className="mt-7 border-t border-[#F3E9D2]/15 pt-5 text-sm leading-relaxed text-[#F3E9D2]/80"
            >
              <p>{t.hero.hoursDaily}</p>
              <p className="mt-1 text-[#F3E9D2]/70">{STORE_INFO.address}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay: 0.28 }}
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

          {/* Kolom kanan: panggung foto dua gelas tenang & bersih */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE_EDITORIAL, delay: 0.14 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-3xl border border-[#F3E9D2]/15 bg-[#F3E9D2]">
              <motion.img
                initial={{ scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.9, ease: EASE_EDITORIAL, delay: 0.14 }}
                src={ASSETS_PATHS.hero}
                alt="Dua gelas minuman Gerai Deru: Matcha dan Coffee"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

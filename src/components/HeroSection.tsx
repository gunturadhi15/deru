import { ArrowDownRight, Clock, MapPin } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import type { StoreWitaStatus } from '../utils/storeHours';

interface HeroSectionProps {
  storeStatus: StoreWitaStatus;
}

const EASE_OUT_SNAPPY = [0.2, 0, 0, 1] as const;

export function HeroSection({ storeStatus }: HeroSectionProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 160, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 160, damping: 24 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4.5, 4.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4.5, -4.5]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  }

  function handlePointerLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <section
      id="beranda"
      className="hero-atmosphere relative overflow-hidden text-[#F3E9D2]"
    >
      <div
        aria-hidden="true"
        className="artisan-grain pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-9 pb-14 sm:px-6 sm:pt-14 sm:pb-20">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
          {/* Kolom kiri: animasi masuk bertahap 100ms per bagian semantik */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT_SNAPPY, delay: 0 }}
              className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#F3E9D2]/20 bg-[#F3E9D2]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F3E9D2] backdrop-blur-xs"
            >
              <span
                className={`relative flex h-2.5 w-2.5 items-center justify-center rounded-full ${
                  storeStatus.isOpen ? 'bg-[#8BD164]' : 'bg-[#D9B89C]'
                }`}
                aria-hidden="true"
              >
                {storeStatus.isOpen ? (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8BD164] opacity-75" />
                ) : null}
              </span>
              <span>{storeStatus.label}</span>
              <span className="text-[#F3E9D2]/55">·</span>
              <span className="tabular-nums text-[#F3E9D2]/90">
                {storeStatus.currentWitaTime}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE_OUT_SNAPPY, delay: 0.08 }}
              className="mt-5 text-3xl leading-[1.1] font-extrabold tracking-tight text-[#FFFDF7] sm:text-5xl lg:text-[3.25rem]"
            >
              {STORE_INFO.name}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE_OUT_SNAPPY, delay: 0.16 }}
            >
              <p className="mt-3 text-xl font-medium text-[#F3E9D2] sm:text-2xl">
                {STORE_INFO.taglineLead}{' '}
                <span className="font-serif-accent text-3xl tracking-normal text-[#FFFDF7] sm:text-[2.1rem]">
                  {STORE_INFO.taglineAccent}
                </span>
              </p>

              <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#F3E9D2]/85">
                <p className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8BAE66]"
                    aria-hidden="true"
                  />
                  <span>{STORE_INFO.hoursLabel}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A784]"
                    aria-hidden="true"
                  />
                  <span>{STORE_INFO.address}</span>
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE_OUT_SNAPPY, delay: 0.24 }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <a
                href="#menu"
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-6 py-3 text-sm font-semibold text-[#FFFDF7] shadow-md hover:bg-[#3F5929]"
              >
                <span>Lihat menu</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#paket-acara"
                className="btn-press inline-flex items-center justify-center rounded-full border border-[#F3E9D2]/30 bg-[#F3E9D2]/8 px-6 py-3 text-sm font-semibold text-[#F3E9D2] backdrop-blur-xs hover:bg-[#F3E9D2]/16"
              >
                Hitung paket acara
              </a>
            </motion.div>
          </div>

          {/* Kolom kanan: panggung foto dua gelas dengan kedalaman perspektif halus */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_OUT_SNAPPY, delay: 0.14 }}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{ perspective: 900 }}
            className="lg:col-span-6"
          >
            <motion.div
              style={{ rotateX, rotateY }}
              className="relative rounded-[28px] border border-[#F3E9D2]/18 bg-gradient-to-br from-[#F3E9D2]/14 via-[#F3E9D2]/6 to-transparent p-2.5 shadow-[var(--shadow-dark-stage)]"
            >
              <div className="overflow-hidden rounded-[22px] bg-[#F3E9D2]">
                <img
                  src={ASSETS_PATHS.hero}
                  alt="Dua gelas minuman Gerai Deru: Matcha dan Coffee"
                  className="aspect-[3/2] w-full object-cover"
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 px-2 pb-0.5 text-xs text-[#F3E9D2]/80">
                <span className="font-semibold text-[#FFFDF7]">
                  Matcha &amp; Slow Bar Coffee
                </span>
                <span className="tabular-nums rounded-full bg-[#F3E9D2]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#F3E9D2]">
                  Denpasar Timur
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

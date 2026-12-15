import { Clock, MapPin } from 'lucide-react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import type { StoreWitaStatus } from '../utils/storeHours';

interface HeroSectionProps {
  storeStatus: StoreWitaStatus;
}

export function HeroSection({ storeStatus }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="bg-[#1F2B18] text-[#F3E9D2]"
    >
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Kolom kiri: info gerai, status WITA, dan dua tombol utama */}
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#F3E9D2]/20 bg-[#F3E9D2]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F3E9D2]">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  storeStatus.isOpen ? 'bg-[#8BD164]' : 'bg-[#D9B89C]'
                }`}
                aria-hidden="true"
              />
              <span>{storeStatus.label}</span>
              <span className="text-[#F3E9D2]/70">·</span>
              <span className="tabular-nums text-[#F3E9D2]/85">
                {storeStatus.currentWitaTime}
              </span>
            </div>

            <h1 className="mt-5 text-3xl leading-[1.12] font-extrabold tracking-tight text-[#FFFDF7] sm:text-5xl">
              {STORE_INFO.name}
            </h1>

            <p className="mt-3 text-xl font-medium text-[#F3E9D2] sm:text-2xl">
              {STORE_INFO.taglineLead}{' '}
              <span className="font-serif-accent text-2xl tracking-normal text-[#F3E9D2] sm:text-3xl">
                {STORE_INFO.taglineAccent}
              </span>
            </p>

            <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#F3E9D2]/85">
              <p className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F3E9D2]/75"
                  aria-hidden="true"
                />
                <span>{STORE_INFO.hoursLabel}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F3E9D2]/75"
                  aria-hidden="true"
                />
                <span>{STORE_INFO.address}</span>
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="btn-press inline-flex items-center justify-center rounded-full bg-[#4C6B32] px-6 py-3 text-sm font-semibold text-[#FFFDF7] shadow-sm hover:bg-[#3F5929]"
              >
                Lihat menu
              </a>
              <a
                href="#paket-acara"
                className="btn-press inline-flex items-center justify-center rounded-full border border-[#F3E9D2]/35 bg-transparent px-6 py-3 text-sm font-semibold text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
              >
                Hitung paket acara
              </a>
            </div>
          </div>

          {/* Kolom kanan: foto dua gelas matcha dan kopi */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#F3E9D2]/15 bg-[#F3E9D2] shadow-xl">
              <img
                src={ASSETS_PATHS.hero}
                alt="Dua gelas minuman Gerai Deru: Matcha dan Coffee"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

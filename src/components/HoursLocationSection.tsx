import { Check, Clock, Copy, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { STORE_INFO } from '../data/deruData';
import type { StoreWitaStatus } from '../utils/storeHours';
import { SPRING_SNAPPY } from '../utils/motionTokens';

interface HoursLocationSectionProps {
  storeStatus: StoreWitaStatus;
  onNotifyToast?: (msg: string) => void;
}

function CopySwapIcon({ copied }: { copied: boolean }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {copied ? (
        <motion.span
          key="check"
          initial={{ opacity: 0, scale: 0.25 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.25 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <Check className="h-3.5 w-3.5 text-[#4C6B32]" aria-hidden="true" />
        </motion.span>
      ) : (
        <motion.span
          key="copy"
          initial={{ opacity: 0, scale: 0.25 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.25 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function HoursLocationSection({
  storeStatus,
  onNotifyToast,
}: HoursLocationSectionProps) {
  const [copiedField, setCopiedField] = useState<'address' | 'phone' | null>(
    null,
  );

  async function handleCopy(text: string, field: 'address' | 'phone') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      onNotifyToast?.(
        field === 'address' ? 'Alamat gerai tersalin' : 'Nomor WhatsApp tersalin',
      );
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Abaikan jika clipboard diblokir oleh browser
    }
  }

  return (
    <section
      id="jam-lokasi"
      aria-labelledby="heading-jam-lokasi"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="heading-jam-lokasi"
            className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-3xl"
          >
            Jam &amp; Lokasi Gerai
          </h2>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3E9D2] px-3.5 py-1.5 text-xs font-semibold text-[#24301F]">
            <span
              className={`h-2 w-2 rounded-full ${
                storeStatus.isOpen ? 'bg-[#4C6B32]' : 'bg-[#7A4A2B]'
              }`}
              aria-hidden="true"
            />
            {storeStatus.label} · {storeStatus.currentWitaTime}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Jam Operasional */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#24301F]/8 bg-[#F6F1E6] p-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                <Clock className="h-4 w-4 text-[#4C6B32]" aria-hidden="true" />
                <span>Jam operasional</span>
              </div>
              <p className="mt-2.5 text-base font-semibold text-[#24301F]">
                {STORE_INFO.hoursLabel}
              </p>
              <p className="mt-1 text-xs text-[#53604B]">
                Status buka/tutup otomatis mengikuti waktu WITA (Bali).
              </p>
            </div>
          </div>

          {/* Alamat & Google Maps */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#24301F]/8 bg-[#F6F1E6] p-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                <MapPin className="h-4 w-4 text-[#7A4A2B]" aria-hidden="true" />
                <span>Alamat gerai</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#24301F]">
                {STORE_INFO.address}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={STORE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
              >
                <span>Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy(STORE_INFO.address, 'address')}
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
              >
                <CopySwapIcon copied={copiedField === 'address'} />
                <span>
                  {copiedField === 'address' ? 'Tersalin' : 'Salin alamat'}
                </span>
              </button>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#24301F]/8 bg-[#F6F1E6] p-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                <MessageCircle className="h-4 w-4 text-[#4C6B32]" aria-hidden="true" />
                <span>WhatsApp Gerai</span>
              </div>
              <p className="tabular-nums mt-2.5 text-base font-bold text-[#7A4A2B]">
                {STORE_INFO.whatsappDisplay}
              </p>
              <p className="mt-1 text-xs text-[#53604B]">
                Untuk pesan minuman satuan maupun tanya paket acara.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/${STORE_INFO.whatsappLinkNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
              >
                <span>Chat WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  handleCopy(STORE_INFO.whatsappDisplay, 'phone')
                }
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
              >
                <CopySwapIcon copied={copiedField === 'phone'} />
                <span>
                  {copiedField === 'phone' ? 'Tersalin' : 'Salin nomor'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

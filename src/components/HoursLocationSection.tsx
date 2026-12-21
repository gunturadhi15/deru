import {
  buildWhatsAppUrl,
  sanitizeSafeUrl,
  type StoreSettingsRow,
  type StoreWitaStatus,
} from '../shared';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import {
  formatStoreHoursLabel,
  resolveStoreStatusText,
} from '../utils/storeDisplay';
import { EditorialReveal } from './MotionPrimitives';

interface HoursLocationSectionProps {
  storeSettings: StoreSettingsRow;
  storeStatus: StoreWitaStatus;
}

export function HoursLocationSection({
  storeSettings,
  storeStatus,
}: HoursLocationSectionProps) {
  const { lang, t } = useLanguage();
  const [copiedField, setCopiedField] = useState<'address' | 'phone' | null>(
    null,
  );

  const statusLabel = resolveStoreStatusText(storeStatus, {
    openNow: t.hero.openNow,
    closedNow: t.hero.closedNow,
  });
  const hoursLabel = formatStoreHoursLabel(
    lang,
    storeSettings,
    t.hero.hoursDaily,
  );
  const safeMapsUrl = sanitizeSafeUrl(storeSettings.maps_url, {
    autoHttps: true,
  });

  async function handleCopy(text: string, field: 'address' | 'phone') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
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
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20"
    >
      <EditorialReveal>
        <div className="editorial-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-2 border-b border-[#24301F]/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <h2
              id="heading-jam-lokasi"
              className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-3xl"
            >
              {t.hoursLocation.title}
            </h2>
            <span className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-[#24301F]">
              <span
                className={`h-2 w-2 rounded-full ${
                  storeStatus.isOpen ? 'bg-[#4C6B32]' : 'bg-[#7A4A2B]'
                }`}
                aria-hidden="true"
              />
              {statusLabel} · {storeStatus.currentWitaTime}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Jam Operasional */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#F6F1E6] p-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                  <Clock className="h-4 w-4 text-[#4C6B32]" aria-hidden="true" />
                  <span>{t.hoursLocation.hoursCardTitle}</span>
                </div>
                <p className="mt-3 text-base font-semibold text-[#24301F]">
                  {hoursLabel}
                </p>
                <p className="mt-1 text-xs text-[#5A6652]">
                  {t.hoursLocation.hoursAutoNote}
                </p>
              </div>
            </div>

            {/* Alamat & Google Maps */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#F6F1E6] p-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                  <MapPin className="h-4 w-4 text-[#7A4A2B]" aria-hidden="true" />
                  <span>{t.hoursLocation.addressCardTitle}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#24301F]">
                  {storeSettings.alamat}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {safeMapsUrl ? (
                  <a
                    href={safeMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                  >
                    <span>{t.hoursLocation.googleMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleCopy(storeSettings.alamat, 'address')}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
                >
                  {copiedField === 'address' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#4C6B32]" aria-hidden="true" />
                      <span>{t.hoursLocation.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.hoursLocation.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#F6F1E6] p-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
                  <MessageCircle
                    className="h-4 w-4 text-[#4C6B32]"
                    aria-hidden="true"
                  />
                  <span>{t.hoursLocation.waCardTitle}</span>
                </div>
                <p
                  dir="ltr"
                  className="tabular-nums mt-3 w-fit text-base font-bold text-[#7A4A2B]"
                >
                  {storeSettings.whatsapp}
                </p>
                <p className="mt-1 text-xs text-[#5A6652]">
                  {t.hoursLocation.waNote}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={buildWhatsAppUrl('Halo Gerai Deru!', storeSettings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                >
                  <span>{t.hoursLocation.chatWa}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(storeSettings.whatsapp, 'phone')}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#4C6B32]" aria-hidden="true" />
                      <span>{t.hoursLocation.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.hoursLocation.copyNumber}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </EditorialReveal>
    </section>
  );
}

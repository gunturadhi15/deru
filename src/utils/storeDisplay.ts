import {
  formatTimeDisplay,
  type StoreSettingsRow,
  type StoreWitaStatus,
} from '../shared';
import type { LanguageCode } from '../i18n/types';

/**
 * Memformat label jam buka gerai agar konsisten di Hero, Lokasi, dan Footer.
 */
export function formatStoreHoursLabel(
  lang: LanguageCode,
  storeSettings: Pick<StoreSettingsRow, 'jam_buka' | 'jam_tutup'>,
  translatedDailyText: string,
): string {
  if (lang === 'id') {
    return `Setiap hari, ${formatTimeDisplay(storeSettings.jam_buka)}–${formatTimeDisplay(storeSettings.jam_tutup)} WITA`;
  }
  return translatedDailyText;
}

/**
 * Menentukan teks status buka/tutup gerai sesuai bahasa aktif.
 */
export function resolveStoreStatusText(
  storeStatus: StoreWitaStatus,
  labels: { openNow: string; closedNow: string },
): string {
  if (storeStatus.temporarilyClosed) return 'Tutup sementara';
  return storeStatus.isOpen ? labels.openNow : labels.closedNow;
}

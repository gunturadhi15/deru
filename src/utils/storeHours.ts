import { STORE_INFO } from '../data/deruData';

export interface StoreWitaStatus {
  isOpen: boolean;
  label: 'Sedang buka' | 'Sedang tutup';
  currentWitaTime: string;
}

/**
 * Menentukan status buka/tutup Gerai Deru berdasarkan jam operasional
 * 13.00–21.00 WITA (zona waktu Asia/Makassar).
 */
export function getStoreWitaStatus(now: Date = new Date()): StoreWitaStatus {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STORE_INFO.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minutePart = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const hour = Number(hourPart);

  // Jam operasional 13.00 sampai tepat sebelum 21.00 WITA
  const isOpen =
    hour >= STORE_INFO.openHourWita && hour < STORE_INFO.closeHourWita;

  return {
    isOpen,
    label: isOpen ? 'Sedang buka' : 'Sedang tutup',
    currentWitaTime: `${hourPart}.${minutePart} WITA`,
  };
}

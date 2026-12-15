import { STORE_INFO } from '../data/deruData';

/**
 * Memformat angka ke format Rupiah tanpa spasi, contoh: 18000 -> "Rp18.000".
 */
export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const grouped = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp${grouped}`;
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return 'Belum ditentukan';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function formatWitaDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return `${new Intl.DateTimeFormat('id-ID', {
    timeZone: STORE_INFO.timeZone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed)} WITA`;
}

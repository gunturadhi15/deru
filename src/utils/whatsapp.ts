import { STORE_INFO } from '../data/deruData';
import type {
  DeliveryMethod,
  EventCalculatorInput,
  EventCalculatorResult,
  OrderItemRecord,
  ProductItem,
} from '../types/deru';
import { formatIndonesianDate, formatRupiah } from './formatters';

export interface RegularOrderWhatsAppPayload {
  items: OrderItemRecord[];
  total: number;
  customerName: string;
  deliveryMethod: DeliveryMethod;
  note: string;
}

/**
 * Format pesan WhatsApp untuk pesanan menu satuan (Bagian 7A brief):
 * Halo Deru, saya mau pesan:
 * - [qty]× [menu] (Rp[subtotal])
 * Total: Rp[total]
 * Nama: [nama]
 * Cara terima: [pilihan]
 * Catatan: [catatan]
 */
export function buildRegularOrderWhatsAppMessage(
  payload: RegularOrderWhatsAppPayload,
): string {
  const itemLines = payload.items.map(
    (item) =>
      `- ${item.quantity}× ${item.productName} (${formatRupiah(item.subtotal)})`,
  );

  const cleanName = payload.customerName.trim() || '-';
  const cleanNote = payload.note.trim() || '-';

  return [
    'Halo Deru, saya mau pesan:',
    ...itemLines,
    `Total: ${formatRupiah(payload.total)}`,
    `Nama: ${cleanName}`,
    `Cara terima: ${payload.deliveryMethod}`,
    `Catatan: ${cleanNote}`,
  ].join('\n');
}

/**
 * Format pesan WhatsApp untuk paket acara (Bagian 7A brief):
 * Halo Deru, saya ingin menanyakan paket berikut:
 * - Acara: [jenis]
 * - Tanggal: [tanggal]
 * - Jumlah: [jumlah] gelas
 * - Varian: [daftar]
 * - Budget: [budget]
 * - Kisaran di website: [kisaran]
 * Apakah tersedia?
 */
export function buildEventPackageWhatsAppMessage(
  input: EventCalculatorInput,
  result: EventCalculatorResult,
  allProducts: ProductItem[],
): string {
  const variantNames = allProducts
    .filter((p) => input.selectedVariantIds.includes(p.id))
    .map((p) => p.name);

  const budgetText =
    input.budget && input.budget > 0
      ? formatRupiah(input.budget)
      : 'Belum ditentukan';

  return [
    'Halo Deru, saya ingin menanyakan paket berikut:',
    `- Acara: ${input.eventType || 'Belum ditentukan'}`,
    `- Tanggal: ${formatIndonesianDate(input.eventDate)}`,
    `- Jumlah: ${input.quantity} gelas`,
    `- Varian: ${variantNames.length > 0 ? variantNames.join(', ') : 'Belum dipilih'}`,
    `- Budget: ${budgetText}`,
    `- Kisaran di website: ${result.rangeDisplay}`,
    'Apakah tersedia?',
  ].join('\n');
}

export function buildWhatsAppUrl(
  message: string,
  phone: string = STORE_INFO.whatsappLinkNumber,
): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

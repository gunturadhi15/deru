import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS, STORE_INFO } from '../data/deruData';
import { calculateEventPackage } from './calculator';
import {
  buildEventPackageWhatsAppMessage,
  buildRegularOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from './whatsapp';

describe('Tahap 2: Kalkulator paket acara & tautan WhatsApp', () => {
  it('memenuhi uji brief Bagian 6: 100 gelas rentang 18.000–22.000 dengan diskon 5% = Rp1.710.000 – Rp2.090.000', () => {
    const result = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-28',
        quantity: 100,
        budget: null,
        selectedVariantIds: ['coconut-matcha', 'butterscotch-matcha'], // 18.000 & 22.000
      },
      EXAMPLE_MENU_PRODUCTS,
    );

    expect(result.belowMinimum).toBe(false);
    expect(result.discountApplied).toBe(true);
    expect(result.discountRate).toBe(0.05);
    expect(result.lowerBound).toBe(1710000);
    expect(result.upperBound).toBe(2090000);
    expect(result.rangeDisplay).toBe('Rp1.710.000 – Rp2.090.000');
  });

  it('menampilkan "Sekitar Rp..." bila batas bawah sama dengan batas atas', () => {
    const result = calculateEventPackage(
      {
        eventType: 'Acara kantor',
        eventDate: '2026-12-28',
        quantity: 30,
        budget: null,
        selectedVariantIds: ['matcha-latte'], // 16.000 x 30 = 480.000
      },
      EXAMPLE_MENU_PRODUCTS,
    );

    expect(result.isSinglePrice).toBe(true);
    expect(result.rangeDisplay).toBe('Sekitar Rp480.000');
  });

  it('mengevaluasi ketiga kondisi budget (masuk, bisa disesuaikan, melebihi) serta minimal 20 gelas & pilih minimal satu varian', () => {
    const base = {
      eventType: 'Ulang tahun',
      eventDate: '2026-12-28',
      quantity: 100,
      selectedVariantIds: ['coconut-matcha', 'butterscotch-matcha'],
    };

    expect(
      calculateEventPackage({ ...base, budget: 2100000 }, EXAMPLE_MENU_PRODUCTS)
        .budgetLabel,
    ).toBe('Masuk budget');

    const adjustable = calculateEventPackage(
      { ...base, budget: 1900000 },
      EXAMPLE_MENU_PRODUCTS,
    );
    expect(adjustable.budgetLabel).toBe('Bisa disesuaikan');
    expect(adjustable.budgetAdvice).toContain('Coconut Matcha');

    const over = calculateEventPackage(
      { ...base, budget: 1500000 },
      EXAMPLE_MENU_PRODUCTS,
    );
    expect(over.budgetLabel).toBe('Melebihi budget');
    expect(over.budgetAdvice.length).toBeGreaterThan(0);

    expect(
      calculateEventPackage(
        { ...base, quantity: 10, budget: null },
        EXAMPLE_MENU_PRODUCTS,
      ).belowMinimum,
    ).toBe(true);

    expect(
      calculateEventPackage(
        { ...base, selectedVariantIds: [], budget: null },
        EXAMPLE_MENU_PRODUCTS,
      ).hasSelectedVariants,
    ).toBe(false);
  });

  it('menyusun pesan WhatsApp pesanan satuan & paket acara persis sesuai Bagian 7', () => {
    const orderMsg = buildRegularOrderWhatsAppMessage({
      items: [
        {
          productId: 'matcha-latte',
          productName: 'Matcha Latte',
          quantity: 2,
          unitPrice: 16000,
          subtotal: 32000,
        },
      ],
      total: 32000,
      customerName: 'Putri',
      deliveryMethod: 'Ambil di gerai',
      note: 'Es sedang',
    });

    expect(orderMsg).toBe(
      [
        'Halo Deru, saya mau pesan:',
        '- 2× Matcha Latte (Rp32.000)',
        'Total: Rp32.000',
        'Nama: Putri',
        'Cara terima: Ambil di gerai',
        'Catatan: Es sedang',
      ].join('\n'),
    );

    const url = buildWhatsAppUrl(orderMsg);
    expect(url.startsWith(`https://wa.me/${STORE_INFO.whatsappLinkNumber}?text=`)).toBe(
      true,
    );

    const pkgInput = {
      eventType: 'Ulang tahun',
      eventDate: '2026-12-28',
      quantity: 100,
      budget: 2000000,
      selectedVariantIds: ['coconut-matcha', 'butterscotch-matcha'],
    };
    const pkgResult = calculateEventPackage(pkgInput, EXAMPLE_MENU_PRODUCTS);
    const pkgMsg = buildEventPackageWhatsAppMessage(
      pkgInput,
      pkgResult,
      EXAMPLE_MENU_PRODUCTS,
    );
    expect(pkgMsg).toContain('Halo Deru, saya ingin menanyakan paket berikut:');
    expect(pkgMsg).toContain('- Jumlah: 100 gelas');
    expect(pkgMsg).toContain(
      '- Varian: Coconut Matcha, Butterscotch Matcha',
    );
    expect(pkgMsg).toContain(
      '- Kisaran di website: Rp1.710.000 – Rp2.090.000',
    );
    expect(pkgMsg).toContain('Apakah tersedia?');
  });
});

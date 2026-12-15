import { describe, expect, it } from 'vitest';
import { createOrderRecord } from '../services/deruStore';

describe('Tahap 4: Simulasi pembayaran web', () => {
  it('mencatat pesanan simulasi web berstatus awal "baru" dan simulasi "menunggu"', () => {
    const order = createOrderRecord({
      customerName: 'Putri',
      customerPhone: '087884632336',
      deliveryMethod: 'Ambil di gerai',
      note: 'Tanpa sedotan plastik',
      items: [
        {
          productId: 'matcha-aren',
          productName: 'Matcha Aren',
          quantity: 1,
          unitPrice: 20000,
          subtotal: 20000,
        },
      ],
      total: 20000,
      orderMethod: 'Simulasi Web',
      paymentSimulationStatus: 'menunggu',
    });

    expect(order.orderMethod).toBe('Simulasi Web');
    expect(order.status).toBe('baru');
    expect(order.paymentSimulationStatus).toBe('menunggu');
  });
});

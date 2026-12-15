import { describe, expect, it } from 'vitest';
import { ADMIN_DEMO_CREDENTIALS, EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import {
  authenticateAdmin,
  buildCustomerCrmList,
  createOrderRecord,
  updateOrderStatusInList,
} from '../services/deruStore';
import { DEFAULT_MENU_FILTER, filterMenuProducts } from './catalogFilter';

describe('Tahap 3: Autentikasi admin, sinkronisasi produk, pesanan & CRM', () => {
  it('menolak kredensial salah dan memblokir CRM bagi pengunjung tanpa login', () => {
    expect(authenticateAdmin('salah@deru.id', '1234')).toBe(false);
    expect(
      authenticateAdmin(
        ADMIN_DEMO_CREDENTIALS.email,
        ADMIN_DEMO_CREDENTIALS.password,
      ),
    ).toBe(true);

    const sampleOrder = createOrderRecord({
      customerName: 'Putri',
      customerPhone: '087884632336',
      deliveryMethod: 'Ambil di gerai',
      note: 'Es sedang',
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
      orderMethod: 'WhatsApp',
    });

    expect(buildCustomerCrmList([sampleOrder], false)).toEqual([]);

    const crm = buildCustomerCrmList([sampleOrder], true);
    expect(crm.length).toBe(1);
    expect(crm[0].name).toBe('Putri');
    expect(crm[0].totalSpent).toBe(32000);
  });

  it('mencatat pesanan WA sebagai status "baru" dan memperbarui CRM saat status berubah', () => {
    const o1 = createOrderRecord({
      customerName: 'Guntur',
      customerPhone: '0811111111',
      deliveryMethod: 'Diantar',
      note: '',
      items: [
        {
          productId: 'kopi-gula-aren',
          productName: 'Kopi Gula Aren',
          quantity: 1,
          unitPrice: 18000,
          subtotal: 18000,
        },
      ],
      total: 18000,
      orderMethod: 'WhatsApp',
    });
    expect(o1.status).toBe('baru');

    const canceled = updateOrderStatusInList([o1], o1.id, 'batal');
    expect(canceled[0].status).toBe('batal');
    const crmAfterCancel = buildCustomerCrmList(canceled, true);
    expect(crmAfterCancel[0].totalSpent).toBe(0);
    expect(crmAfterCancel[0].orderCount).toBe(1);
  });

  it('perubahan menu admin langsung memengaruhi daftar menu pembeli', () => {
    const edited = EXAMPLE_MENU_PRODUCTS.map((item) =>
      item.id === 'matcha-latte'
        ? { ...item, price: 17000, available: false }
        : item.id === 'black-coffee'
          ? { ...item, visible: false }
          : item,
    );

    const visibleForBuyer = filterMenuProducts(edited, DEFAULT_MENU_FILTER);
    expect(visibleForBuyer.some((p) => p.id === 'black-coffee')).toBe(false);
    const updatedLatte = visibleForBuyer.find((p) => p.id === 'matcha-latte');
    expect(updatedLatte?.price).toBe(17000);
    expect(updatedLatte?.available).toBe(false);
  });
});

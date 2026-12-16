import type {
  EventCalculatorResult,
  ProductItem,
} from '../types/deru';
import type { MenuFilterCategory } from '../utils/catalogFilter';
import { formatRupiah } from '../utils/formatters';

export type LanguageCode = 'id' | 'en' | 'ja' | 'zh' | 'ko';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'id', shortLabel: 'ID', nativeName: 'Bahasa Indonesia' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文' },
  { code: 'ko', shortLabel: 'KO', nativeName: '한국어' },
];

export interface TranslationDictionary {
  skipToContent: string;
  languageLabel: string;
  nav: {
    menu: string;
    packages: string;
    order: string;
    hoursLocation: string;
    openNav: string;
    closeNav: string;
  };
  hero: {
    openNow: string;
    closedNow: string;
    hoursDaily: string;
    viewMenu: string;
    calculatePackage: string;
  };
  menu: {
    titleBefore: string;
    titleAccent: string;
    titleAfter: string;
    subtitle: string;
    showingCount: (shown: number, total: number) => string;
    searchPlaceholder: string;
    clearSearch: string;
    sortDefault: string;
    sortAsc: string;
    sortDesc: string;
    notFoundTitle: string;
    notFoundSubtitle: string;
    showAll: string;
    soldOut: string;
    add: string;
    inOrder: (qty: number) => string;
  };
  categories: Record<MenuFilterCategory, string>;
  detail: {
    closeLabel: string;
    noteLabel: string;
    chips: [string, string, string, string];
    addPrefix: string;
    soldOutNotice: string;
  };
  cart: {
    title: string;
    closeLabel: string;
    emptyTitle: string;
    emptySubtitle: string;
    totalLabel: string;
    clearLabel: string;
    proceed: string;
  };
  calculator: {
    titleBefore: string;
    titleAccent: string;
    subtitle: (minQty: number, discountThreshold: number) => string;
    eventTypeLabel: string;
    eventDateLabel: string;
    quantityLabel: string;
    cupUnit: string;
    budgetLabel: string;
    budgetPlaceholder: string;
    budgetHint: string;
    variantsLabel: (count: number) => string;
    selectAllMatcha: string;
    selectAllCoffee: string;
    reset: string;
    estimateTitle: string;
    discountBadge: string;
    minQtyWarning: (minQty: number) => string;
    pickOneTitle: string;
    pickOneAdvice: string;
    summaryLine: (qty: number, unitRange: string, discountApplied: boolean) => string;
    discountIncluded: string;
    disclaimer: string;
    askWa: string;
    singlePrefix: string;
    withinBudget: string;
    withinBudgetAdvice: (remaining: string) => string;
    withinBudgetExact: string;
    adjustableBudget: string;
    adjustableAdvice: (names: string, price: string) => string;
    overBudget: string;
    overBudgetAdviceAffordable: (qty: number) => string;
    overBudgetAdviceReduce: string;
    overBudgetAdviceSwap: (name: string, price: string) => string;
    overBudgetAdviceCheaper: string;
  };
  eventTypes: Record<string, string>;
  order: {
    title: string;
    subtitle: string;
    clearCart: string;
    cartSection: string;
    emptyTitle: string;
    emptySubtitle: string;
    pickMenuFirst: string;
    perCup: string;
    total: string;
    customerData: string;
    nameLabel: string;
    namePlaceholder: string;
    nameRequiredError: string;
    phoneLabel: string;
    deliveryLabel: string;
    deliveryPickup: string;
    deliveryCourier: string;
    noteLabel: string;
    notePlaceholder: string;
    orderMethodLabel: string;
    tabWa: string;
    tabGrab: string;
    tabSim: string;
    waPreviewIntro: string;
    waEmptyNotice: string;
    waSendBtn: string;
    waSentFeedback: string;
    grabTitle: string;
    grabHelper: string;
    grabCopy: string;
    grabCopied: string;
    simBadge: string;
    simNotice: string;
    simQrArea: string;
    simCreateBtn: string;
    simCodeLabel: string;
    simStatusLabel: string;
    simStatusWaiting: string;
    simStatusPaid: string;
    simMarkPaidBtn: string;
    simResetBtn: string;
  };
  hoursLocation: {
    title: string;
    hoursCardTitle: string;
    hoursAutoNote: string;
    addressCardTitle: string;
    googleMaps: string;
    copyAddress: string;
    waCardTitle: string;
    waNote: string;
    chatWa: string;
    copyNumber: string;
    copied: string;
  };
  footer: {
    adminBtn: string;
    baliLabel: string;
  };
}

const ID_DICT: TranslationDictionary = {
  skipToContent: 'Langsung ke konten utama',
  languageLabel: 'Pilih bahasa',
  nav: {
    menu: 'Menu',
    packages: 'Paket acara',
    order: 'Pesanan',
    hoursLocation: 'Jam & lokasi',
    openNav: 'Buka menu navigasi',
    closeNav: 'Tutup menu navigasi',
  },
  hero: {
    openNow: 'Sedang buka',
    closedNow: 'Sedang tutup',
    hoursDaily: 'Setiap hari, 13.00–21.00 WITA',
    viewMenu: 'Lihat menu',
    calculatePackage: 'Hitung paket acara',
  },
  menu: {
    titleBefore: 'Pilihan ',
    titleAccent: 'Menu',
    titleAfter: ' Deru',
    subtitle:
      'Pilih varian favoritmu atau ketuk kartu untuk mengatur catatan racikan.',
    showingCount: (shown, total) => `Menampilkan ${shown} dari ${total} menu`,
    searchPlaceholder: 'Cari menu atau rasa...',
    clearSearch: 'Hapus kata pencarian',
    sortDefault: 'Urutan bawaan',
    sortAsc: 'Harga termurah',
    sortDesc: 'Harga termahal',
    notFoundTitle: 'Menu tidak ditemukan',
    notFoundSubtitle: 'Coba kata kunci lain atau pilih kategori Semua.',
    showAll: 'Tampilkan semua menu',
    soldOut: 'Habis',
    add: 'Tambah',
    inOrder: (qty) => `${qty} di pesanan`,
  },
  categories: {
    Semua: 'Semua',
    Matcha: 'Matcha',
    Coffee: 'Coffee',
    Lainnya: 'Lainnya',
  },
  detail: {
    closeLabel: 'Tutup detail menu',
    noteLabel: 'Catatan racikan (opsional)',
    chips: ['Es normal', 'Es sedikit', 'Less sugar', 'Normal sugar'],
    addPrefix: 'Tambah',
    soldOutNotice: 'Menu ini sedang habis dan belum bisa dipesan.',
  },
  cart: {
    title: 'Keranjang Pesanan',
    closeLabel: 'Tutup keranjang',
    emptyTitle: 'Keranjang masih kosong',
    emptySubtitle: 'Pilih minuman dari bagian Menu untuk mulai memesan.',
    totalLabel: 'Total pesanan',
    clearLabel: 'Kosongkan keranjang',
    proceed: 'Lanjut ke Pemesanan',
  },
  calculator: {
    titleBefore: 'Kalkulator ',
    titleAccent: 'Paket Acara',
    subtitle: (minQty, discountThreshold) =>
      `Hitung kisaran harga untuk ulang tahun, acara kantor, kampus, atau pernikahan (minimal ${minQty} gelas, diskon 5% mulai ${discountThreshold} gelas).`,
    eventTypeLabel: 'Jenis acara',
    eventDateLabel: 'Tanggal acara',
    quantityLabel: 'Jumlah gelas',
    cupUnit: 'gelas',
    budgetLabel: 'Budget (opsional)',
    budgetPlaceholder: 'Contoh: 2.000.000',
    budgetHint: 'Opsional, untuk cek kesesuaian dengan anggaran.',
    variantsLabel: (count) => `Pilih varian (${count} dipilih)`,
    selectAllMatcha: '+ Semua Matcha',
    selectAllCoffee: '+ Semua Coffee',
    reset: 'Reset',
    estimateTitle: 'Kisaran harga paket',
    discountBadge: 'Diskon 5% aktif',
    minQtyWarning: (minQty) => `Minimal pemesanan ${minQty} gelas`,
    pickOneTitle: 'Pilih minimal satu varian',
    pickOneAdvice:
      'Centang minimal satu varian minuman di atas untuk melihat kisaran harga.',
    summaryLine: (qty, unitRange, discountApplied) =>
      `Untuk ${qty} gelas · harga satuan ${unitRange}${discountApplied ? ' (sudah dikurangi diskon 5%)' : ''}`,
    discountIncluded: ' (sudah dikurangi diskon 5%)',
    disclaimer: 'Belum termasuk ongkir. Harga pasti dikonfirmasi Deru.',
    askWa: 'Tanya paket lewat WhatsApp',
    singlePrefix: 'Sekitar',
    withinBudget: 'Masuk budget',
    withinBudgetAdvice: (remaining) =>
      `Budget mencukupi semua pilihan varian, masih tersisa sekitar ${remaining}.`,
    withinBudgetExact: 'Budget pas dengan batas atas pilihan varian saat ini.',
    adjustableBudget: 'Bisa disesuaikan',
    adjustableAdvice: (names, price) =>
      `Pilih porsi lebih banyak ke varian lebih murah (${names} · ${price}) agar total tetap di dalam budget.`,
    overBudget: 'Melebihi budget',
    overBudgetAdviceAffordable: (qty) =>
      `Saran: kurangi jumlah menjadi sekitar ${qty} gelas`,
    overBudgetAdviceReduce: 'Saran: kurangi jumlah gelas atau sesuaikan budget',
    overBudgetAdviceSwap: (name, price) =>
      `atau ganti ke varian lebih hemat seperti ${name} (${price}).`,
    overBudgetAdviceCheaper: 'atau pilih varian dengan harga lebih terjangkau.',
  },
  eventTypes: {
    'Ulang tahun': 'Ulang tahun',
    'Acara kantor': 'Acara kantor',
    'Acara kampus/sekolah': 'Acara kampus/sekolah',
    Pernikahan: 'Pernikahan',
    Lainnya: 'Lainnya',
  },
  order: {
    title: 'Pesananmu',
    subtitle: 'Cek isi keranjang, isi data pemesan, lalu pilih cara pesan.',
    clearCart: 'Kosongkan keranjang',
    cartSection: 'Keranjang minuman',
    emptyTitle: 'Keranjang masih kosong',
    emptySubtitle: 'Pilih minuman di bagian Menu, lalu tekan tombol Tambah.',
    pickMenuFirst: 'Pilih menu dulu',
    perCup: '/ gelas',
    total: 'Total',
    customerData: 'Data pemesan',
    nameLabel: 'Nama',
    namePlaceholder: 'Nama kamu',
    nameRequiredError: 'Isi nama dulu sebelum mengirim pesanan.',
    phoneLabel: 'Nomor WhatsApp (opsional)',
    deliveryLabel: 'Cara terima',
    deliveryPickup: 'Ambil di gerai',
    deliveryCourier: 'Diantar',
    noteLabel: 'Catatan',
    notePlaceholder: 'Misal: es sedikit, manis normal, atau patokan alamat antar',
    orderMethodLabel: 'Cara pesan',
    tabWa: 'WhatsApp',
    tabGrab: 'GrabFood',
    tabSim: 'Bayar di web (Simulasi)',
    waPreviewIntro: 'Ringkasan pesan untuk WhatsApp Deru:',
    waEmptyNotice:
      'Tambahkan minuman ke keranjang terlebih dahulu untuk melihat format pesan.',
    waSendBtn: 'Kirim pesanan lewat WhatsApp',
    waSentFeedback:
      'Pesanan dicatat berstatus "baru". Lanjutkan konfirmasi di WhatsApp yang terbuka.',
    grabTitle: 'Nama gerai di GrabFood:',
    grabHelper:
      'Tautan langsung belum tersedia. Salin nama gerai di atas lalu cari di aplikasi GrabFood.',
    grabCopy: 'Salin nama gerai',
    grabCopied: 'Nama gerai tersalin',
    simBadge: 'SIMULASI PEMBAYARAN — BUKAN TRANSAKSI ASLI',
    simNotice:
      'Tahap awal hanya simulasi tampilan alur bayar tanpa QR asli. Saat rilis pembayaran sungguhan, sistem memakai Midtrans atau Xendit dengan kunci rahasia hanya di server dan status lunas dipastikan lewat webhook.',
    simQrArea: 'Area Ilustrasi Simulasi (Tanpa QR Asli)',
    simCreateBtn: 'Buat pesanan simulasi',
    simCodeLabel: 'Kode simulasi:',
    simStatusLabel: 'Status simulasi:',
    simStatusWaiting: 'menunggu',
    simStatusPaid: 'lunas',
    simMarkPaidBtn: 'Simulasikan lunas (demo)',
    simResetBtn: 'Buat simulasi baru',
  },
  hoursLocation: {
    title: 'Jam & Lokasi Gerai',
    hoursCardTitle: 'Jam operasional',
    hoursAutoNote: 'Status buka/tutup otomatis mengikuti waktu WITA (Bali).',
    addressCardTitle: 'Alamat gerai',
    googleMaps: 'Google Maps',
    copyAddress: 'Salin alamat',
    waCardTitle: 'WhatsApp Gerai',
    waNote: 'Untuk pesan minuman satuan maupun tanya paket acara.',
    chatWa: 'Chat WhatsApp',
    copyNumber: 'Salin nomor',
    copied: 'Tersalin',
  },
  footer: {
    adminBtn: 'Dashboard Admin',
    baliLabel: 'Denpasar Timur, Bali',
  },
};

const EN_DICT: TranslationDictionary = {
  skipToContent: 'Skip to main content',
  languageLabel: 'Select language',
  nav: {
    menu: 'Menu',
    packages: 'Event Packages',
    order: 'Order',
    hoursLocation: 'Hours & Location',
    openNav: 'Open navigation menu',
    closeNav: 'Close navigation menu',
  },
  hero: {
    openNow: 'Open now',
    closedNow: 'Closed now',
    hoursDaily: 'Daily, 13.00–21.00 WITA',
    viewMenu: 'View menu',
    calculatePackage: 'Estimate event package',
  },
  menu: {
    titleBefore: 'Deru ',
    titleAccent: 'Menu',
    titleAfter: ' Selection',
    subtitle:
      'Pick your favorite drink or tap a card to customize ice and sweetness notes.',
    showingCount: (shown, total) => `Showing ${shown} of ${total} items`,
    searchPlaceholder: 'Search drinks or flavors...',
    clearSearch: 'Clear search query',
    sortDefault: 'Default order',
    sortAsc: 'Lowest price',
    sortDesc: 'Highest price',
    notFoundTitle: 'No menu items found',
    notFoundSubtitle: 'Try another keyword or switch to All categories.',
    showAll: 'Show all items',
    soldOut: 'Sold out',
    add: 'Add',
    inOrder: (qty) => `${qty} in order`,
  },
  categories: {
    Semua: 'All',
    Matcha: 'Matcha',
    Coffee: 'Coffee',
    Lainnya: 'Others',
  },
  detail: {
    closeLabel: 'Close menu details',
    noteLabel: 'Drink preferences (optional)',
    chips: ['Regular ice', 'Less ice', 'Less sugar', 'Normal sugar'],
    addPrefix: 'Add',
    soldOutNotice: 'This item is currently sold out.',
  },
  cart: {
    title: 'Your Order Bag',
    closeLabel: 'Close bag',
    emptyTitle: 'Your bag is empty',
    emptySubtitle: 'Pick a drink from the Menu section to start ordering.',
    totalLabel: 'Order total',
    clearLabel: 'Clear bag',
    proceed: 'Proceed to Order',
  },
  calculator: {
    titleBefore: 'Event ',
    titleAccent: 'Package',
    subtitle: (minQty, discountThreshold) =>
      `Estimate price range for birthdays, office events, campus gatherings, or weddings (minimum ${minQty} cups, 5% off for ${discountThreshold}+ cups).`,
    eventTypeLabel: 'Event type',
    eventDateLabel: 'Event date',
    quantityLabel: 'Number of cups',
    cupUnit: 'cups',
    budgetLabel: 'Budget (optional)',
    budgetPlaceholder: 'Example: 2.000.000',
    budgetHint: 'Optional, to check if the estimate fits your budget.',
    variantsLabel: (count) => `Select drinks (${count} selected)`,
    selectAllMatcha: '+ All Matcha',
    selectAllCoffee: '+ All Coffee',
    reset: 'Reset',
    estimateTitle: 'Estimated package range',
    discountBadge: '5% discount applied',
    minQtyWarning: (minQty) => `Minimum order is ${minQty} cups`,
    pickOneTitle: 'Select at least one drink',
    pickOneAdvice: 'Select at least one drink above to see the price estimate.',
    summaryLine: (qty, unitRange, discountApplied) =>
      `For ${qty} cups · unit price ${unitRange}${discountApplied ? ' (5% discount included)' : ''}`,
    discountIncluded: ' (5% discount included)',
    disclaimer: 'Delivery fee not included. Final price confirmed by Deru.',
    askWa: 'Inquire via WhatsApp',
    singlePrefix: 'Around',
    withinBudget: 'Within budget',
    withinBudgetAdvice: (remaining) =>
      `Your budget covers all selected drinks, leaving roughly ${remaining}.`,
    withinBudgetExact:
      'Your budget matches the upper bound of your current selection.',
    adjustableBudget: 'Adjustable',
    adjustableAdvice: (names, price) =>
      `Allocate more cups to lower-priced options (${names} · ${price}) to stay within budget.`,
    overBudget: 'Over budget',
    overBudgetAdviceAffordable: (qty) =>
      `Tip: reduce cup count to around ${qty} cups`,
    overBudgetAdviceReduce: 'Tip: reduce cup count or adjust your budget',
    overBudgetAdviceSwap: (name, price) =>
      `or switch to a more affordable option like ${name} (${price}).`,
    overBudgetAdviceCheaper: 'or choose lower-priced drink options.',
  },
  eventTypes: {
    'Ulang tahun': 'Birthday',
    'Acara kantor': 'Office event',
    'Acara kampus/sekolah': 'Campus / School',
    Pernikahan: 'Wedding',
    Lainnya: 'Other',
  },
  order: {
    title: 'Your Order',
    subtitle: 'Review your bag, enter your details, and choose how to order.',
    clearCart: 'Clear bag',
    cartSection: 'Drink bag',
    emptyTitle: 'Your bag is empty',
    emptySubtitle: 'Choose drinks in the Menu section and press Add.',
    pickMenuFirst: 'Browse menu',
    perCup: '/ cup',
    total: 'Total',
    customerData: 'Customer details',
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    nameRequiredError: 'Please enter your name before ordering.',
    phoneLabel: 'WhatsApp number (optional)',
    deliveryLabel: 'Receiving method',
    deliveryPickup: 'Pick up at store',
    deliveryCourier: 'Delivery',
    noteLabel: 'Notes',
    notePlaceholder: 'E.g. less ice, less sugar, or delivery landmark',
    orderMethodLabel: 'Order method',
    tabWa: 'WhatsApp',
    tabGrab: 'GrabFood',
    tabSim: 'Pay on web (Demo)',
    waPreviewIntro: 'WhatsApp message sent to Deru (in Indonesian):',
    waEmptyNotice: 'Add drinks to your bag first to preview the message.',
    waSendBtn: 'Send order via WhatsApp',
    waSentFeedback:
      'Order logged as "new". Continue confirmation in the WhatsApp window.',
    grabTitle: 'Store name on GrabFood:',
    grabHelper:
      'Direct link is not available yet. Copy the store name above and search in GrabFood.',
    grabCopy: 'Copy store name',
    grabCopied: 'Store name copied',
    simBadge: 'PAYMENT SIMULATION — NOT A REAL TRANSACTION',
    simNotice:
      'Demo mode simulates checkout flow without a real QR code. Production payments use Midtrans or Xendit with server-only secret keys and webhook verification.',
    simQrArea: 'Simulation Area (No Real QR Code)',
    simCreateBtn: 'Create simulated order',
    simCodeLabel: 'Simulation ID:',
    simStatusLabel: 'Simulation status:',
    simStatusWaiting: 'pending',
    simStatusPaid: 'paid',
    simMarkPaidBtn: 'Simulate paid (demo)',
    simResetBtn: 'New simulation',
  },
  hoursLocation: {
    title: 'Hours & Location',
    hoursCardTitle: 'Opening hours',
    hoursAutoNote: 'Open/closed status updates automatically in WITA (Bali).',
    addressCardTitle: 'Store address',
    googleMaps: 'Google Maps',
    copyAddress: 'Copy address',
    waCardTitle: 'Store WhatsApp',
    waNote: 'For daily drink orders or event package inquiries.',
    chatWa: 'Chat on WhatsApp',
    copyNumber: 'Copy number',
    copied: 'Copied',
  },
  footer: {
    adminBtn: 'Admin Dashboard',
    baliLabel: 'East Denpasar, Bali',
  },
};

const JA_DICT: TranslationDictionary = {
  skipToContent: 'メインコンテンツへ移動',
  languageLabel: '言語を選択',
  nav: {
    menu: 'メニュー',
    packages: 'イベントプラン',
    order: 'ご注文',
    hoursLocation: '営業時間・場所',
    openNav: 'メニューを開く',
    closeNav: 'メニューを閉じる',
  },
  hero: {
    openNow: '営業中',
    closedNow: '営業時間外',
    hoursDaily: '毎日 13:00–21:00 WITA',
    viewMenu: 'メニューを見る',
    calculatePackage: 'イベント見積もり',
  },
  menu: {
    titleBefore: 'Deru ',
    titleAccent: 'Menu',
    titleAfter: ' ラインナップ',
    subtitle: 'お好みのドリンクを選ぶか、カードをタップして氷や甘さを指定できます。',
    showingCount: (shown, total) => `${total}品中 ${shown}品を表示`,
    searchPlaceholder: 'ドリンク名・味を検索...',
    clearSearch: '検索をクリア',
    sortDefault: '標準順',
    sortAsc: '価格が安い順',
    sortDesc: '価格が高い順',
    notFoundTitle: '該当するメニューがありません',
    notFoundSubtitle: '別のキーワードを試すか「すべて」を選択してください。',
    showAll: 'すべて表示',
    soldOut: '売り切れ',
    add: '追加',
    inOrder: (qty) => `${qty}点選択中`,
  },
  categories: {
    Semua: 'すべて',
    Matcha: '抹茶',
    Coffee: 'コーヒー',
    Lainnya: 'その他',
  },
  detail: {
    closeLabel: '詳細を閉じる',
    noteLabel: 'カスタマイズ（任意）',
    chips: ['氷ふつう', '氷少なめ', '甘さ控えめ', '甘さふつう'],
    addPrefix: '追加',
    soldOutNotice: '現在売り切れのため注文できません。',
  },
  cart: {
    title: '注文バッグ',
    closeLabel: 'バッグを閉じる',
    emptyTitle: 'バッグは空です',
    emptySubtitle: 'メニューからお好みのドリンクを追加してください。',
    totalLabel: '合計金額',
    clearLabel: 'バッグを空にする',
    proceed: '注文フォームへ進む',
  },
  calculator: {
    titleBefore: 'イベント ',
    titleAccent: '見積もり',
    subtitle: (minQty, discountThreshold) =>
      `誕生日やオフィス・学校イベント、結婚式向けの概算見積もり（最小${minQty}杯、${discountThreshold}杯以上で5%割引）。`,
    eventTypeLabel: 'イベントの種類',
    eventDateLabel: '開催日',
    quantityLabel: '杯数',
    cupUnit: '杯',
    budgetLabel: 'ご予算（任意）',
    budgetPlaceholder: '例: 2.000.000',
    budgetHint: '任意入力。選択ドリンクが予算に収まるか判定します。',
    variantsLabel: (count) => `ドリンクを選択（${count}種選択中）`,
    selectAllMatcha: '+ 抹茶すべて',
    selectAllCoffee: '+ コーヒーすべて',
    reset: 'リセット',
    estimateTitle: '概算価格レンジ',
    discountBadge: '5%割引適用中',
    minQtyWarning: (minQty) => `最小注文数は${minQty}杯です`,
    pickOneTitle: '1種類以上選択してください',
    pickOneAdvice: '上のドリンクを1つ以上選ぶと概算が表示されます。',
    summaryLine: (qty, unitRange, discountApplied) =>
      `${qty}杯 · 単価 ${unitRange}${discountApplied ? '（5%割引後）' : ''}`,
    discountIncluded: '（5%割引後）',
    disclaimer: '送料別。確定金額はDeruよりご案内します。',
    askWa: 'WhatsAppで相談する',
    singlePrefix: '約',
    withinBudget: '予算内です',
    withinBudgetAdvice: (remaining) =>
      `すべての選択ドリンクが予算内です（約${remaining}の余裕があります）。`,
    withinBudgetExact: '現在の選択の上限がご予算とちょうど一致しています。',
    adjustableBudget: '調整可能',
    adjustableAdvice: (names, price) =>
      `より手頃なドリンク（${names} · ${price}）の割合を増やすと予算内に収まります。`,
    overBudget: '予算超過',
    overBudgetAdviceAffordable: (qty) => `提案: 約${qty}杯に調整する`,
    overBudgetAdviceReduce: '提案: 杯数を減らすかご予算を調整する',
    overBudgetAdviceSwap: (name, price) =>
      `、または ${name}（${price}）へ変更してください。`,
    overBudgetAdviceCheaper: '、またはより手頃なメニューをお選びください。',
  },
  eventTypes: {
    'Ulang tahun': '誕生日',
    'Acara kantor': 'オフィス・法人',
    'Acara kampus/sekolah': '学校・キャンパス',
    Pernikahan: 'ウェディング',
    Lainnya: 'その他',
  },
  order: {
    title: 'ご注文内容',
    subtitle: 'カートとお客様情報を確認し、注文方法をお選びください。',
    clearCart: '空にする',
    cartSection: '選択中のドリンク',
    emptyTitle: 'カートは空です',
    emptySubtitle: 'メニューから「追加」を押してドリンクを選んでください。',
    pickMenuFirst: 'メニューを選ぶ',
    perCup: '/ 杯',
    total: '合計',
    customerData: 'お客様情報',
    nameLabel: 'お名前',
    namePlaceholder: 'お名前を入力',
    nameRequiredError: '送信前にお名前を入力してください。',
    phoneLabel: 'WhatsApp番号（任意）',
    deliveryLabel: '受取方法',
    deliveryPickup: '店頭受取',
    deliveryCourier: 'デリバリー',
    noteLabel: '備考',
    notePlaceholder: '例：氷少なめ、甘さ控えめ、配達先の目印など',
    orderMethodLabel: '注文方法',
    tabWa: 'WhatsApp',
    tabGrab: 'GrabFood',
    tabSim: 'ウェブ決済（デモ）',
    waPreviewIntro: 'Deru宛てのWhatsApp送信メッセージ（インドネシア語形式）：',
    waEmptyNotice: 'ドリンクを追加すると送信プレビューが表示されます。',
    waSendBtn: 'WhatsAppで注文を送信',
    waSentFeedback:
      '注文を「新規」として記録しました。開いたWhatsAppで確認を続けてください。',
    grabTitle: 'GrabFood 店舗名:',
    grabHelper:
      '直リンクは準備中です。上の店舗名をコピーしてGrabFoodアプリで検索してください。',
    grabCopy: '店舗名をコピー',
    grabCopied: 'コピーしました',
    simBadge: '決済シミュレーション — 実際の決済ではありません',
    simNotice:
      'デモ用の画面表示のみで実際のQRコードは含まれません。本番環境ではMidtransまたはXenditのサーバーキーとWebhookで決済を確認します。',
    simQrArea: 'シミュレーション表示（実際のQRなし）',
    simCreateBtn: 'デモ注文を作成',
    simCodeLabel: 'デモID:',
    simStatusLabel: 'ステータス:',
    simStatusWaiting: '待機中',
    simStatusPaid: '支払済（デモ）',
    simMarkPaidBtn: '支払済みにする（デモ）',
    simResetBtn: '新しいデモを作成',
  },
  hoursLocation: {
    title: '営業時間・アクセス',
    hoursCardTitle: '営業時間',
    hoursAutoNote: '営業状況はバリ時間（WITA）に基づき自動更新されます。',
    addressCardTitle: '店舗住所',
    googleMaps: 'Googleマップ',
    copyAddress: '住所をコピー',
    waCardTitle: '店舗 WhatsApp',
    waNote: '通常注文やイベントパッケージのお問い合わせはこちら。',
    chatWa: 'WhatsAppで連絡',
    copyNumber: '番号をコピー',
    copied: 'コピー済',
  },
  footer: {
    adminBtn: '管理画面',
    baliLabel: 'バリ島 東デンパサール',
  },
};

const ZH_DICT: TranslationDictionary = {
  skipToContent: '跳至主要内容',
  languageLabel: '选择语言',
  nav: {
    menu: '菜单',
    packages: '活动套餐',
    order: '订单',
    hoursLocation: '营业时间与地址',
    openNav: '打开导航菜单',
    closeNav: '关闭导航菜单',
  },
  hero: {
    openNow: '营业中',
    closedNow: '已打烊',
    hoursDaily: '每日 13:00–21:00 WITA',
    viewMenu: '查看菜单',
    calculatePackage: '活动套餐估价',
  },
  menu: {
    titleBefore: 'Deru ',
    titleAccent: 'Menu',
    titleAfter: ' 精选',
    subtitle: '选择你喜欢的饮品，或点击卡片自定义冰量与甜度备注。',
    showingCount: (shown, total) => `显示 ${shown} / ${total} 款饮品`,
    searchPlaceholder: '搜索饮品名称或口味...',
    clearSearch: '清除搜索',
    sortDefault: '默认排序',
    sortAsc: '价格从低到高',
    sortDesc: '价格从高到低',
    notFoundTitle: '未找到相关饮品',
    notFoundSubtitle: '请尝试其他关键词或切换至“全部”。',
    showAll: '显示全部菜单',
    soldOut: '售罄',
    add: '添加',
    inOrder: (qty) => `已选 ${qty} 杯`,
  },
  categories: {
    Semua: '全部',
    Matcha: '抹茶',
    Coffee: '咖啡',
    Lainnya: '其他',
  },
  detail: {
    closeLabel: '关闭饮品详情',
    noteLabel: '口味备注（可选）',
    chips: ['正常冰', '少冰', '少糖', '正常糖'],
    addPrefix: '添加',
    soldOutNotice: '该饮品目前售罄，暂不可点单。',
  },
  cart: {
    title: '购物车',
    closeLabel: '关闭购物车',
    emptyTitle: '购物车还是空的',
    emptySubtitle: '请先在菜单区域挑选喜欢的饮品。',
    totalLabel: '订单总计',
    clearLabel: '清空购物车',
    proceed: '前往下单',
  },
  calculator: {
    titleBefore: '活动 ',
    titleAccent: '套餐估价',
    subtitle: (minQty, discountThreshold) =>
      `估算生日派对、公司团建、校园活动或婚礼饮品价格范围（最少 ${minQty} 杯，满 ${discountThreshold} 杯享 95 折）。`,
    eventTypeLabel: '活动类型',
    eventDateLabel: '活动日期',
    quantityLabel: '饮品杯数',
    cupUnit: '杯',
    budgetLabel: '预算（可选）',
    budgetPlaceholder: '例如: 2.000.000',
    budgetHint: '选填，用于判断当前搭配是否符合预算。',
    variantsLabel: (count) => `选择饮品（已选 ${count} 款）`,
    selectAllMatcha: '+ 全选抹茶',
    selectAllCoffee: '+ 全选咖啡',
    reset: '重置',
    estimateTitle: '套餐预估区间',
    discountBadge: '已享 5% 折扣',
    minQtyWarning: (minQty) => `起订量为 ${minQty} 杯`,
    pickOneTitle: '请至少选择一款饮品',
    pickOneAdvice: '请在上方勾选至少一款饮品以计算预估价格。',
    summaryLine: (qty, unitRange, discountApplied) =>
      `共 ${qty} 杯 · 单价 ${unitRange}${discountApplied ? '（已含 5% 折扣）' : ''}`,
    discountIncluded: '（已含 5% 折扣）',
    disclaimer: '不含运费，最终价格以 Deru 确认为准。',
    askWa: '通过 WhatsApp 咨询套餐',
    singlePrefix: '约',
    withinBudget: '符合预算',
    withinBudgetAdvice: (remaining) =>
      `预算充足，可覆盖所选饮品，约剩余 ${remaining}。`,
    withinBudgetExact: '预算刚好符合当前最高预估金额。',
    adjustableBudget: '可灵活调整',
    adjustableAdvice: (names, price) =>
      `建议多分配较实惠的款式（${names} · ${price}）以控制在预算内。`,
    overBudget: '超出预算',
    overBudgetAdviceAffordable: (qty) => `建议：将数量调整至约 ${qty} 杯`,
    overBudgetAdviceReduce: '建议：减少杯数或调整预算',
    overBudgetAdviceSwap: (name, price) =>
      `，或更换为更实惠的 ${name}（${price}）。`,
    overBudgetAdviceCheaper: '，或选择单价更低的饮品。',
  },
  eventTypes: {
    'Ulang tahun': '生日派对',
    'Acara kantor': '公司活动',
    'Acara kampus/sekolah': '校园活动',
    Pernikahan: '婚礼',
    Lainnya: '其他',
  },
  order: {
    title: '你的订单',
    subtitle: '核对购物车与联系人信息后，选择下单方式。',
    clearCart: '清空购物车',
    cartSection: '已选饮品',
    emptyTitle: '购物车为空',
    emptySubtitle: '请在上方菜单点击“添加”选择饮品。',
    pickMenuFirst: '去选菜单',
    perCup: '/ 杯',
    total: '总计',
    customerData: '下单人信息',
    nameLabel: '姓名',
    namePlaceholder: '请输入姓名',
    nameRequiredError: '下单前请先填写姓名。',
    phoneLabel: 'WhatsApp 号码（选填）',
    deliveryLabel: '取餐方式',
    deliveryPickup: '到店自取',
    deliveryCourier: '配送上门',
    noteLabel: '备注',
    notePlaceholder: '例如：少冰、少糖或配送地址参照物',
    orderMethodLabel: '下单方式',
    tabWa: 'WhatsApp',
    tabGrab: 'GrabFood',
    tabSim: '网页模拟支付',
    waPreviewIntro: '发送至 Deru WhatsApp 的订单内容（印尼语格式）：',
    waEmptyNotice: '请先添加饮品至购物车以查看消息格式。',
    waSendBtn: '通过 WhatsApp 发送订单',
    waSentFeedback: '订单已记录为“新订单”，请在打开的 WhatsApp 中确认。',
    grabTitle: 'GrabFood 店铺名称：',
    grabHelper: '暂无直达链接，请复制上方店名并在 GrabFood 应用中搜索。',
    grabCopy: '复制店名',
    grabCopied: '已复制店名',
    simBadge: '模拟支付演示 — 非真实交易',
    simNotice:
      '此阶段仅演示流程，不含真实收款码。正式上线将接入 Midtrans 或 Xendit，密钥仅存服务器端并通过 Webhook 确认支付状态。',
    simQrArea: '模拟展示区（无真实二维码）',
    simCreateBtn: '创建模拟订单',
    simCodeLabel: '模拟单号：',
    simStatusLabel: '模拟状态：',
    simStatusWaiting: '待支付',
    simStatusPaid: '已支付（演示）',
    simMarkPaidBtn: '模拟已付款（演示）',
    simResetBtn: '新建模拟订单',
  },
  hoursLocation: {
    title: '营业时间与门店位置',
    hoursCardTitle: '营业时间',
    hoursAutoNote: '营业状态依据巴厘岛 WITA 时区自动判断。',
    addressCardTitle: '门店地址',
    googleMaps: 'Google 地图',
    copyAddress: '复制地址',
    waCardTitle: '门店 WhatsApp',
    waNote: '日常点单与活动套餐咨询。',
    chatWa: '联系 WhatsApp',
    copyNumber: '复制号码',
    copied: '已复制',
  },
  footer: {
    adminBtn: '管理后台',
    baliLabel: '巴厘岛东登巴萨',
  },
};

const KO_DICT: TranslationDictionary = {
  skipToContent: '본문으로 바로 가기',
  languageLabel: '언어 선택',
  nav: {
    menu: '메뉴',
    packages: '이벤트 패키지',
    order: '주문하기',
    hoursLocation: '영업시간 및 위치',
    openNav: '메뉴 열기',
    closeNav: '메뉴 닫기',
  },
  hero: {
    openNow: '영업 중',
    closedNow: '영업 종료',
    hoursDaily: '매일 13:00–21:00 WITA',
    viewMenu: '메뉴 보기',
    calculatePackage: '이벤트 견적 계산',
  },
  menu: {
    titleBefore: 'Deru ',
    titleAccent: 'Menu',
    titleAfter: ' 컬렉션',
    subtitle: '원하는 음료를 고르거나 카드를 눌러 얼음과 당도 옵션을 추가하세요.',
    showingCount: (shown, total) => `${total}개 중 ${shown}개 표시`,
    searchPlaceholder: '메뉴 또는 맛 검색...',
    clearSearch: '검색어 지우기',
    sortDefault: '기본 정렬',
    sortAsc: '낮은 가격순',
    sortDesc: '높은 가격순',
    notFoundTitle: '일치하는 메뉴가 없습니다',
    notFoundSubtitle: '다른 검색어를 입력하거나 전체 카테고리를 선택해 주세요.',
    showAll: '전체 메뉴 보기',
    soldOut: '품절',
    add: '담기',
    inOrder: (qty) => `${qty}잔 담김`,
  },
  categories: {
    Semua: '전체',
    Matcha: '말차',
    Coffee: '커피',
    Lainnya: '기타',
  },
  detail: {
    closeLabel: '메뉴 상세 닫기',
    noteLabel: '음료 옵션 (선택 사항)',
    chips: ['얼음 보통', '얼음 적게', '덜 달게', '기본 당도'],
    addPrefix: '담기',
    soldOutNotice: '현재 품절되어 주문할 수 없는 메뉴입니다.',
  },
  cart: {
    title: '주문 장바구니',
    closeLabel: '장바구니 닫기',
    emptyTitle: '장바구니가 비어 있습니다',
    emptySubtitle: '메뉴 섹션에서 원하는 음료를 먼저 담아 주세요.',
    totalLabel: '총 주문 금액',
    clearLabel: '장바구니 비우기',
    proceed: '주문서 작성하기',
  },
  calculator: {
    titleBefore: '이벤트 ',
    titleAccent: '패키지 견적',
    subtitle: (minQty, discountThreshold) =>
      `생일, 사내 행사, 학교 행사, 웨딩을 위한 음료 예상 견적 (최소 ${minQty}잔, ${discountThreshold}잔 이상 5% 할인).`,
    eventTypeLabel: '행사 종류',
    eventDateLabel: '행사 날짜',
    quantityLabel: '수량',
    cupUnit: '잔',
    budgetLabel: '예산 (선택)',
    budgetPlaceholder: '예: 2.000.000',
    budgetHint: '예산에 맞는지 확인하려면 금액을 입력하세요.',
    variantsLabel: (count) => `메뉴 선택 (${count}개 선택됨)`,
    selectAllMatcha: '+ 말차 전체',
    selectAllCoffee: '+ 커피 전체',
    reset: '초기화',
    estimateTitle: '예상 견적 범위',
    discountBadge: '5% 할인 적용',
    minQtyWarning: (minQty) => `최소 주문 수량은 ${minQty}잔입니다`,
    pickOneTitle: '최소 1개 메뉴를 선택하세요',
    pickOneAdvice: '예상 가격을 보려면 위에서 음료를 1개 이상 선택하세요.',
    summaryLine: (qty, unitRange, discountApplied) =>
      `${qty}잔 기준 · 단가 ${unitRange}${discountApplied ? ' (5% 할인 적용)' : ''}`,
    discountIncluded: ' (5% 할인 적용)',
    disclaimer: '배송비 별도. 최종 가격은 Deru에서 확정 안내합니다.',
    askWa: 'WhatsApp으로 문의하기',
    singlePrefix: '약',
    withinBudget: '예산 내 가능',
    withinBudgetAdvice: (remaining) =>
      `선택한 모든 음료가 예산 내에 들어오며 약 ${remaining}의 여유가 있습니다.`,
    withinBudgetExact: '예산이 현재 선택의 상한선과 정확히 일치합니다.',
    adjustableBudget: '조정 가능',
    adjustableAdvice: (names, price) =>
      `더 합리적인 가격의 메뉴(${names} · ${price}) 비중을 늘리면 예산에 맞출 수 있습니다.`,
    overBudget: '예산 초과',
    overBudgetAdviceAffordable: (qty) => `제안: 수량을 약 ${qty}잔으로 줄이기`,
    overBudgetAdviceReduce: '제안: 수량을 줄이거나 예산을 조정하기',
    overBudgetAdviceSwap: (name, price) =>
      `, 또는 ${name}(${price}) 메뉴로 변경해 보세요.`,
    overBudgetAdviceCheaper: ', 또는 더 저렴한 메뉴를 선택해 보세요.',
  },
  eventTypes: {
    'Ulang tahun': '생일 파티',
    'Acara kantor': '회사 행사',
    'Acara kampus/sekolah': '학교 / 캠퍼스',
    Pernikahan: '결혼식',
    Lainnya: '기타',
  },
  order: {
    title: '내 주문',
    subtitle: '장바구니와 주문자 정보를 확인한 뒤 주문 방법을 선택하세요.',
    clearCart: '장바구니 비우기',
    cartSection: '담긴 음료',
    emptyTitle: '장바구니가 비어 있습니다',
    emptySubtitle: '메뉴에서 담기 버튼을 눌러 음료를 추가하세요.',
    pickMenuFirst: '메뉴 보러 가기',
    perCup: '/ 잔',
    total: '합계',
    customerData: '주문자 정보',
    nameLabel: '이름',
    namePlaceholder: '성함을 입력하세요',
    nameRequiredError: '주문 전 이름을 입력해 주세요.',
    phoneLabel: 'WhatsApp 번호 (선택)',
    deliveryLabel: '수령 방법',
    deliveryPickup: '매장 픽업',
    deliveryCourier: '배달',
    noteLabel: '요청 사항',
    notePlaceholder: '예: 얼음 적게, 덜 달게 또는 배달 참고 위치',
    orderMethodLabel: '주문 방식',
    tabWa: 'WhatsApp',
    tabGrab: 'GrabFood',
    tabSim: '웹 결제 (데모)',
    waPreviewIntro: 'Deru WhatsApp으로 전송되는 주문 메시지 (인도네시아어 양식):',
    waEmptyNotice: '메시지 미리보기를 보려면 음료를 장바구니에 담아 주세요.',
    waSendBtn: 'WhatsApp으로 주문 보내기',
    waSentFeedback:
      '주문이 "신규" 상태로 기록되었습니다. 열린 WhatsApp 창에서 확인을 진행하세요.',
    grabTitle: 'GrabFood 매장 이름:',
    grabHelper:
      '직접 연결 링크가 아직 없습니다. 위 매장명을 복사해 GrabFood 앱에서 검색해 주세요.',
    grabCopy: '매장명 복사',
    grabCopied: '복사됨',
    simBadge: '결제 시뮬레이션 — 실제 결제가 아닙니다',
    simNotice:
      '초기 데모용 흐름으로 실제 QR 코드가 없습니다. 실제 결제 연동 시 Midtrans 또는 Xendit을 사용하며 서버 비밀 키와 웹훅으로 결제를 검증합니다.',
    simQrArea: '시뮬레이션 영역 (실제 QR 없음)',
    simCreateBtn: '모의 주문 생성',
    simCodeLabel: '모의 코드:',
    simStatusLabel: '모의 상태:',
    simStatusWaiting: '대기 중',
    simStatusPaid: '결제 완료 (데모)',
    simMarkPaidBtn: '결제 완료 시뮬레이션',
    simResetBtn: '새 시뮬레이션 만들기',
  },
  hoursLocation: {
    title: '영업시간 및 매장 위치',
    hoursCardTitle: '영업시간',
    hoursAutoNote: '발리 현지 시간(WITA)에 따라 영업 여부가 자동 표시됩니다.',
    addressCardTitle: '매장 주소',
    googleMaps: 'Google 지도',
    copyAddress: '주소 복사',
    waCardTitle: '매장 WhatsApp',
    waNote: '개별 음료 주문 및 단체 패키지 문의.',
    chatWa: 'WhatsApp 채팅',
    copyNumber: '번호 복사',
    copied: '복사됨',
  },
  footer: {
    adminBtn: '관리자 대시보드',
    baliLabel: '발리 동덴파사르',
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  id: ID_DICT,
  en: EN_DICT,
  ja: JA_DICT,
  zh: ZH_DICT,
  ko: KO_DICT,
};

export const PRODUCT_DESCRIPTION_TRANSLATIONS: Record<
  Exclude<LanguageCode, 'id'>,
  Record<string, string>
> = {
  en: {
    'signature-matchatime': 'Creamy matcha crafted with Deru’s signature balance.',
    'matcha-latte': 'Classic smooth and creamy iced matcha latte.',
    'clear-matcha': 'Pure matcha whisked with chilled water, clean and light.',
    'orange-matcha': 'Zesty fresh orange layered with smooth matcha.',
    'coconut-matcha': 'Refreshing matcha paired with cool coconut water.',
    'cloud-matcha': 'Light creamy matcha topped with velvety cloud foam.',
    'cold-whisk-matchalatte': 'Bold, silky cold-whisked matcha latte.',
    'strawberry-matcha': 'Sweet strawberry base layered under rich matcha.',
    'chocolate-matcha': 'Balanced harmony of rich chocolate and earthy matcha.',
    'milky-mango-matcha': 'Creamy mango milk blended with smooth matcha.',
    'matcha-coffee': 'Creamy matcha paired with espresso in one glass.',
    'blackcurrant-matcha': 'Tangy blackcurrant meeting smooth matcha.',
    'matcha-pistachio': 'Creamy matcha blended with nutty pistachio.',
    'butterscotch-matcha': 'Creamy matcha with butterscotch syrup and crisp crumbs.',
    'blue-matcha': 'Vibrant butterfly pea tea layered with creamy matcha.',
    'black-coffee': 'Chilled slow-bar black coffee, clean and bold.',
    'coffee-latte': 'Smooth espresso balanced with fresh chilled milk.',
    'signature-kopi-deru': 'Deru’s signature creamy slow-bar milk coffee.',
    'kopi-gula-aren': 'Espresso, fresh milk, and rich palm sugar.',
    'vanila-latte': 'Smooth coffee latte infused with fragrant vanilla.',
    'butterscotch-latte': 'Creamy milk coffee with savory-sweet butterscotch.',
    'kopi-pistachio': 'Creamy iced coffee with roasted pistachio notes.',
    'authentic-thai-tea': 'Smooth Thai tea brewed from Chatramue tea leaves.',
    'susu-pistachio': 'Light creamy fresh milk infused with pistachio flavor.',
  },
  ja: {
    'signature-matchatime': 'Deru自慢のバランスで仕上げたクリーミーな抹茶。',
    'matcha-latte': 'なめらかでコクのある定番アイス抹茶ラテ。',
    'clear-matcha': '抹茶と冷水だけのすっきり爽やかな一杯。',
    'orange-matcha': '爽やかなオレンジとまろやかな抹茶の二層仕立て。',
    'coconut-matcha': 'ココナッツウォーターと抹茶の南国風ドリンク。',
    'cloud-matcha': '軽い飲み口の抹茶にふんわりクリームフォームを重ねて。',
    'cold-whisk-matchalatte': '冷水で点てた濃厚でなめらかな抹茶ラテ。',
    'strawberry-matcha': '甘酸っぱい苺と香り高い抹茶の組み合わせ。',
    'chocolate-matcha': 'チョコレートと抹茶が調和したリッチな味わい。',
    'milky-mango-matcha': 'まろやかなマンゴーミルクと抹茶のハーモニー。',
    'matcha-coffee': 'クリーミーな抹茶とコーヒーが一度に楽しめる一杯。',
    'blackcurrant-matcha': 'カシスの酸味と抹茶のまろやかさが引き立つ味わい。',
    'matcha-pistachio': '香ばしいピスタチオが香るクリーミー抹茶。',
    'butterscotch-matcha': 'バタースコッチシロップとサクサククランブルの抹茶。',
    'blue-matcha': 'バタフライピーの青と抹茶が美しいクリーミーラテ。',
    'black-coffee': 'スローバーで丁寧に淹れたすっきりキレのあるブラック。',
    'coffee-latte': 'エスプレッソと新鮮なミルクのやさしいバランス。',
    'signature-kopi-deru': 'スローバー特製、まろやかなDeruシグネチャーラテ。',
    'kopi-gula-aren': 'エスプレッソ、ミルク、コクのある黒糖（グラ・アレン）。',
    'vanila-latte': 'バニラがやさしく香るなめらかなコーヒーラテ。',
    'butterscotch-latte': '甘く香ばしいバタースコッチのクリーミーラテ。',
    'kopi-pistachio': 'ピスタチオの風味が広がるクリーミーアイスコーヒー。',
    'authentic-thai-tea': 'タイ産チャトラムー茶葉を使用したまろやかなタイティー。',
    'susu-pistachio': '軽やかで飲みやすいピスタチオ風味のフレッシュミルク。',
  },
  zh: {
    'signature-matchatime': 'Deru 招牌平衡风味奶油抹茶。',
    'matcha-latte': '经典顺滑的浓郁冰抹茶拿铁。',
    'clear-matcha': '纯抹茶粉搭配冰水，清爽纯粹。',
    'orange-matcha': '清新橙香与顺滑抹茶的分层搭配。',
    'coconut-matcha': '清甜椰子水遇上细腻抹茶的热带风味。',
    'cloud-matcha': '轻盈顺滑抹茶搭配绵密奶盖泡沫。',
    'cold-whisk-matchalatte': '冷打手刷制成的浓醇顺滑抹茶拿铁。',
    'strawberry-matcha': '酸甜草莓果酱与浓郁抹茶的层次碰撞。',
    'chocolate-matcha': '醇厚巧克力与抹茶的和谐交融。',
    'milky-mango-matcha': '香甜芒果奶昔融入丝滑抹茶。',
    'matcha-coffee': '奶油抹茶与现萃咖啡的双重风味。',
    'blackcurrant-matcha': '黑加仑酸甜果香遇见顺滑抹茶。',
    'matcha-pistachio': '丝滑抹茶融入坚果开心果香气。',
    'butterscotch-matcha': '太妃焦糖奶油抹茶配香脆饼干碎。',
    'blue-matcha': '蝶豆花蓝茶与奶油抹茶的独特双色层。',
    'black-coffee': '慢吧手冲冰黑咖啡，干净利落。',
    'coffee-latte': '浓缩咖啡与鲜奶平衡融合，口感柔和。',
    'signature-kopi-deru': '慢吧招牌丝滑特调奶咖。',
    'kopi-gula-aren': '浓缩咖啡、鲜奶与椰糖（Gula Aren）风味。',
    'vanila-latte': '散发香草芬芳的顺滑咖啡拿铁。',
    'butterscotch-latte': '咸甜太妃焦糖融入丝滑奶咖。',
    'kopi-pistachio': '醇香奶油冰咖啡搭配开心果坚果风味。',
    'authentic-thai-tea': '采用泰国手标茶（Chatramue）调制，茶香醇和。',
    'susu-pistachio': '清爽顺滑的开心果风味鲜奶。',
  },
  ko: {
    'signature-matchatime': 'Deru만의 시그니처 밸런스로 완성한 크리미 말차.',
    'matcha-latte': '부드럽고 크리미한 클래식 아이스 말차 라떼.',
    'clear-matcha': '순수 말차와 차가운 물로 깔끔하고 가볍게 즐기는 한 잔.',
    'orange-matcha': '상큼한 오렌지와 부드러운 말차의 조화.',
    'coconut-matcha': '시원한 코코넛 워터가 어우러진 트로피컬 말차.',
    'cloud-matcha': '가볍고 부드러운 말차 위에 폭신한 폼을 더한 음료.',
    'cold-whisk-matchalatte': '차갑게 격불해 진하고 매끄러운 말차 라떼.',
    'strawberry-matcha': '달콤한 딸기 베이스와 진한 말차의 레이어.',
    'chocolate-matcha': '초콜릿과 말차가 균형 있게 어우러진 맛.',
    'milky-mango-matcha': '부드러운 망고 밀크와 말차의 달콤한 만남.',
    'matcha-coffee': '크리미한 말차와 커피를 한 잔에 담은 조합.',
    'blackcurrant-matcha': '상큼한 블랙커런트와 부드러운 말차의 조화.',
    'matcha-pistachio': '고소한 피스타치오 풍미가 어우러진 크리미 말차.',
    'butterscotch-matcha': '버터스카치 시럽과 바삭한 크럼을 더한 말차.',
    'blue-matcha': '버터플라이피 블루 티와 크리미 말차의 특별한 층.',
    'black-coffee': '슬로우 바에서 내린 깔끔하고 묵직한 아이스 블랙 커피.',
    'coffee-latte': '에스프레소와 신선한 우유가 부드럽게 어우러진 라떼.',
    'signature-kopi-deru': '슬로우 바 스타일의 시그니처 크리미 밀크 커피.',
    'kopi-gula-aren': '에스프레소, 우유, 진한 팜슈가(굴라 아렌)의 조화.',
    'vanila-latte': '은은한 바닐라 향이 감도는 부드러운 카페 라떼.',
    'butterscotch-latte': '달콤 짭조름한 버터스카치 시럽이 들어간 크리미 라떼.',
    'kopi-pistachio': '고소한 피스타치오 노트가 더해진 크리미 아이스 커피.',
    'authentic-thai-tea': '태국 차트라무 찻잎으로 우려낸 균형 잡힌 타이 티.',
    'susu-pistachio': '가볍고 고소하게 즐기는 피스타치오 우유.',
  },
};

export function translateProductDescription(
  product: ProductItem,
  lang: LanguageCode,
): string {
  if (lang === 'id') return product.description;
  return PRODUCT_DESCRIPTION_TRANSLATIONS[lang][product.id] ?? product.description;
}

export function translateBudgetFeedback(
  result: EventCalculatorResult,
  products: ProductItem[],
  selectedVariantIds: string[],
  budget: number | null,
  lang: LanguageCode,
): { label: string; advice: string } {
  const dict = TRANSLATIONS[lang].calculator;
  if (lang === 'id') {
    return {
      label: result.budgetLabel,
      advice: result.budgetAdvice,
    };
  }

  if (result.budgetStatus === 'within_budget' && budget !== null) {
    const remaining = budget - result.upperBound;
    return {
      label: dict.withinBudget,
      advice:
        remaining > 0
          ? dict.withinBudgetAdvice(formatRupiah(remaining))
          : dict.withinBudgetExact,
    };
  }

  if (result.budgetStatus === 'adjustable') {
    const names = products
      .filter(
        (p) =>
          p.visible &&
          p.available &&
          selectedVariantIds.includes(p.id) &&
          p.price === result.minUnitPrice,
      )
      .map((p) => p.name)
      .slice(0, 2)
      .join(', ');
    return {
      label: dict.adjustableBudget,
      advice: dict.adjustableAdvice(names, formatRupiah(result.minUnitPrice)),
    };
  }

  if (result.budgetStatus === 'over_budget' && budget !== null) {
    const discountedMin = result.minUnitPrice * (1 - result.discountRate);
    const affordableQty =
      discountedMin > 0 ? Math.floor(budget / discountedMin) : 0;
    const cheaperOutside = products
      .filter(
        (p) =>
          p.visible &&
          p.available &&
          p.price < result.minUnitPrice &&
          !selectedVariantIds.includes(p.id),
      )
      .sort((a, b) => a.price - b.price)[0];

    const lead =
      affordableQty >= result.minQty
        ? dict.overBudgetAdviceAffordable(affordableQty)
        : dict.overBudgetAdviceReduce;
    const tail = cheaperOutside
      ? dict.overBudgetAdviceSwap(
          cheaperOutside.name,
          formatRupiah(cheaperOutside.price),
        )
      : dict.overBudgetAdviceCheaper;

    return {
      label: dict.overBudget,
      advice: `${lead}${tail}`,
    };
  }

  return {
    label: result.budgetLabel,
    advice: result.budgetAdvice,
  };
}

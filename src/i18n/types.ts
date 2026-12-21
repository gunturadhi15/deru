export type BuiltinMenuFilterCategory = 'Semua' | 'Matcha' | 'Coffee' | 'Lainnya';

export type LanguageCode =
  | 'id'
  | 'en'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'fr'
  | 'es'
  | 'de'
  | 'it'
  | 'pt'
  | 'nl'
  | 'ru'
  | 'ar'
  | 'hi'
  | 'th';

export type TextDirection = 'ltr' | 'rtl';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  dir: TextDirection;
}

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
  categories: Record<BuiltinMenuFilterCategory, string>;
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

export interface LocaleBundle {
  dictionary: TranslationDictionary;
  productDescriptions: Record<string, string>;
}

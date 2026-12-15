export type MenuCategory = 'Matcha' | 'Coffee' | 'Lainnya';

export interface ProductItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  image: string;
  available: boolean;
  visible: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type DeliveryMethod = 'Ambil di gerai' | 'Diantar';

export type OrderMethod = 'WhatsApp' | 'Simulasi Web';

export type OrderStatus = 'baru' | 'diproses' | 'selesai' | 'batal';

export type PaymentSimulationStatus = 'menunggu' | 'lunas';

export interface OrderItemRecord {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  note: string;
  items: OrderItemRecord[];
  total: number;
  orderMethod: OrderMethod;
  status: OrderStatus;
  paymentSimulationStatus?: PaymentSimulationStatus;
}

export interface CustomerCrmRecord {
  id: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface EventCalculatorInput {
  eventType: string;
  eventDate: string;
  quantity: number;
  budget: number | null;
  selectedVariantIds: string[];
}

export type BudgetStatus =
  | 'no_budget'
  | 'within_budget'
  | 'adjustable'
  | 'over_budget';

export interface EventCalculatorResult {
  belowMinimum: boolean;
  minQty: number;
  hasSelectedVariants: boolean;
  discountApplied: boolean;
  discountRate: number;
  minUnitPrice: number;
  maxUnitPrice: number;
  lowerBound: number;
  upperBound: number;
  isSinglePrice: boolean;
  rangeDisplay: string;
  budgetStatus: BudgetStatus;
  budgetLabel: string;
  budgetAdvice: string;
}

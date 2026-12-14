export type UnitType = 'box' | 'piece' | 'packet' | 'bundle';

export type SoundLevel = 'Low' | 'Medium' | 'High' | 'Sparkle Only';

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  unit: string; // e.g. "Box", "Piece", "Packet"
  stock: number;
  imageUrl: string;
  additionalImages?: string[];
  isActive: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  soundLevel?: SoundLevel;
  greenCrackerCertified?: boolean;
  safetyDistance?: string; // e.g. "5 meters", "15 meters"
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  displayOrder: number;
}

export interface CustomerAddress {
  id?: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'ONLINE' | 'RAZORPAY';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  unit: string;
  quantity: number;
  total: number;
  imageUrl?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. DWS-2026-00001
  customerId: string; // auth UID or "guest"
  customerName: string;
  phone: string;
  email?: string;
  address: CustomerAddress;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  savedAddresses?: CustomerAddress[];
  role?: 'customer' | 'admin' | 'superadmin';
  createdAt?: string;
  updatedAt?: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  alternativePhone?: string;
  whatsapp: string;
  alternativeWhatsapp?: string;
  email: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  businessHours?: string;
  deliveryCharge: number;
  freeDeliveryThreshold: number;
  minOrderAmount: number;
  codEnabled: boolean;
  onlinePaymentEnabled: boolean;
  announcement: string;
  heroTitle: string;
  heroSubtitle: string;
  safetyAdvisory: string;
  legalNotice: string;
  orderNotificationsEnabled?: boolean;
  fcmVapidKey?: string;
  logoUrl?: string;
  updatedAt?: string;
}

export interface AdminDeviceToken {
  tokenId: string;
  token: string;
  adminUid: string;
  adminEmail: string;
  deviceType: 'Android' | 'iOS' | 'Windows' | 'Mac' | 'Linux' | 'Other';
  deviceName: string;
  userAgent?: string;
  enabled: boolean;
  lastSeenAt: string;
  createdAt: string;
}

export interface NotificationLog {
  orderId: string;
  orderNumber?: string;
  customerName?: string;
  total?: number;
  status: 'dispatching' | 'completed' | 'error' | 'no_tokens' | 'no_authorized_tokens';
  tokensCount?: number;
  successCount?: number;
  failureCount?: number;
  notes?: string;
  dispatchedAt: string;
}

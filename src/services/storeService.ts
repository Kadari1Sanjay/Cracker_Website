import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
  increment,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import {
  Product,
  Category,
  Order,
  CustomerAddress,
  StoreSettings,
  OrderStatus,
  UserProfile,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
} from '../data/initialCatalog';
import { getProductImage } from '../data/productAssets';
import { processAndUploadImage } from '../utils/imageOptimizer';

// Collection paths
export const PRODUCTS_COLLECTION = 'products';
export const CATEGORIES_COLLECTION = 'categories';
export const ORDERS_COLLECTION = 'orders';
export const SETTINGS_COLLECTION = 'settings';
export const USERS_COLLECTION = 'users';
export const ADMINS_COLLECTION = 'admins';

/**
 * Ensures initial store settings exist in Firestore.
 */
export async function getStoreSettings(): Promise<StoreSettings> {
  const docRef = doc(db, SETTINGS_COLLECTION, 'store');
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as StoreSettings;
      const cleanAnnouncement = data.announcement
        ? data.announcement
            .replace(/100%\s*PESO\s*Certified\s*(Green\s*Crackers)?\.?/gi, '')
            .replace(/PESO\s*Certified\s*(Green\s*Crackers)?\.?/gi, '')
            .replace(/Green\s*Certified/gi, 'Festive')
            .replace(/Sivakasi/gi, 'Wholesale')
            .replace(/\s{2,}/g, ' ')
            .trim()
        : DEFAULT_STORE_SETTINGS.announcement;

      const cleanAdvisory = data.safetyAdvisory
        ? data.safetyAdvisory
            .replace(/PESO\s*(&\s*)?/gi, '')
            .replace(/Supreme Court compliant green crackers only\.?/gi, '')
            .replace(/Green\s*Crackers?/gi, 'Crackers')
            .replace(/\s{2,}/g, ' ')
            .trim()
        : DEFAULT_STORE_SETTINGS.safetyAdvisory;

      const cleanSubtitle = data.heroSubtitle
        ? data.heroSubtitle
            .replace(/Direct from Sivakasi:?/gi, '')
            .replace(/Sivakasi/gi, 'Direct')
            .replace(/100%\s*(CSIR-NEERI\s*)?Certified\s*Green\s*Crackers?,?/gi, 'sparklers,')
            .replace(/100%\s*(CSIR-NEERI\s*)?Green\s*Certified/gi, 'Premium Quality')
            .replace(/Green\s*Certified/gi, 'Quality')
            .replace(/\s{2,}/g, ' ')
            .trim()
        : DEFAULT_STORE_SETTINGS.heroSubtitle;

      const cleanCity = data.city && data.city.toLowerCase() === 'sivakasi' ? '' : (data.city || '');

      return {
        ...DEFAULT_STORE_SETTINGS,
        ...data,
        city: cleanCity,
        heroSubtitle: cleanSubtitle,
        announcement: cleanAnnouncement,
        safetyAdvisory: cleanAdvisory,
        deliveryCharge: 0,
        freeDeliveryThreshold: 0,
        minOrderAmount: 0,
      };
    } else {
      // Seed default settings
      await setDoc(docRef, DEFAULT_STORE_SETTINGS);
      return DEFAULT_STORE_SETTINGS;
    }
  } catch (err) {
    console.warn('Could not read settings directly, returning defaults:', err);
    return DEFAULT_STORE_SETTINGS;
  }
}

/**
 * Updates store settings (Admin only).
 */
export async function updateStoreSettings(newSettings: Partial<StoreSettings>): Promise<void> {
  const docRef = doc(db, SETTINGS_COLLECTION, 'store');
  try {
    const payload = sanitizeForFirestore({
      ...newSettings,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${SETTINGS_COLLECTION}/store`);
  }
}

/**
 * Fetches all categories, seeding if empty.
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, CATEGORIES_COLLECTION));
    if (snap.empty) {
      // Seed default categories
      const batch = writeBatch(db);
      for (const cat of INITIAL_CATEGORIES) {
        batch.set(doc(db, CATEGORIES_COLLECTION, cat.id), cat);
      }
      await batch.commit();
      return INITIAL_CATEGORIES;
    }
    const categories: Category[] = [];
    snap.forEach((d) => {
      const cat = d.data() as Category;
      if (cat.description) {
        cat.description = cat.description.replace(/strict PESO guidelines/gi, 'strict safety standards');
      }
      categories.push(cat);
    });
    return categories.sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (err) {
    console.warn('Categories fallback to initial data:', err);
    return INITIAL_CATEGORIES;
  }
}

/**
 * Adds or updates a category.
 */
export async function saveCategory(category: Category): Promise<void> {
  const docRef = doc(db, CATEGORIES_COLLECTION, category.id);
  try {
    await setDoc(docRef, category, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${CATEGORIES_COLLECTION}/${category.id}`);
  }
}

/**
 * Fetches all products from Firestore, seeding with initial 55 products if database is empty.
 */
export async function getProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, PRODUCTS_COLLECTION));
    if (snap.empty) {
      // Batch seed initial 55 products
      const batch = writeBatch(db);
      for (const prod of INITIAL_PRODUCTS) {
        const prodRef = doc(db, PRODUCTS_COLLECTION, prod.id);
        batch.set(prodRef, {
          ...prod,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      await batch.commit();
      return INITIAL_PRODUCTS;
    }

    const products: Product[] = [];
    snap.forEach((d) => {
      const data = d.data() as Product;
      // If image is missing, empty, or an old generic SVG placeholder, upgrade to the realistic AI product image
      const isPlaceholderSvg = !data.imageUrl || data.imageUrl.includes('Diya%20%2F%20Firework%20Emblem') || data.imageUrl.includes('url(%23burst)');
      let finalImage = isPlaceholderSvg ? getProductImage(d.id, data.name, data.categoryId) : data.imageUrl;
      if (finalImage && typeof finalImage === 'string' && finalImage.startsWith('/src/assets/images/')) {
        finalImage = finalImage.replace('/src/assets/images/', '/images/products/');
      }
      let desc = data.description;
      if (desc && desc.includes('Sivakasi')) {
        desc = desc.replace(/pure Sivakasi\s*/gi, 'pure ').replace(/Authentic Sivakasi\s*/gi, 'Authentic ').replace(/Sivakasi\s*/gi, '');
      }
      products.push({ ...data, id: d.id, imageUrl: finalImage, description: desc });
    });
    return products;
  } catch (err) {
    console.warn('Error reading products from Firestore, falling back to initial catalog:', err);
    return INITIAL_PRODUCTS;
  }
}

/**
 * Real-time listener for products.
 */
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  return onSnapshot(
    colRef,
    (snap) => {
      if (snap.empty) {
        callback(INITIAL_PRODUCTS);
        return;
      }
      const products: Product[] = [];
      snap.forEach((d) => {
        const data = d.data() as Product;
        const isPlaceholderSvg = !data.imageUrl || data.imageUrl.includes('Diya%20%2F%20Firework%20Emblem') || data.imageUrl.includes('url(%23burst)');
        let finalImage = isPlaceholderSvg ? getProductImage(d.id, data.name, data.categoryId) : data.imageUrl;
        if (finalImage && typeof finalImage === 'string' && finalImage.startsWith('/src/assets/images/')) {
          finalImage = finalImage.replace('/src/assets/images/', '/images/products/');
        }
        let desc = data.description;
        if (desc && desc.includes('Sivakasi')) {
          desc = desc.replace(/pure Sivakasi\s*/gi, 'pure ').replace(/Authentic Sivakasi\s*/gi, 'Authentic ').replace(/Sivakasi\s*/gi, '');
        }
        products.push({ ...data, id: d.id, imageUrl: finalImage, description: desc });
      });
      callback(products);
    },
    (error) => {
      console.warn('Product snapshot subscription error:', error);
      callback(INITIAL_PRODUCTS);
    }
  );
}

/**
 * Adds a new product (Admin only).
 */
export async function addProduct(product: Omit<Product, 'id'>): Promise<string> {
  const newId = `p-${Date.now()}`;
  const docRef = doc(db, PRODUCTS_COLLECTION, newId);
  try {
    const productData: Product = {
      ...product,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(docRef, productData);
    return newId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${PRODUCTS_COLLECTION}/${newId}`);
  }
}

/**
 * Updates an existing product (Admin only).
 */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  try {
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PRODUCTS_COLLECTION}/${id}`);
  }
}

/**
 * Optimizes a product image file to a lightweight WebP data URL (<80 KB) for direct storage in Firestore.
 * Requires 0 Firebase Storage configuration, avoiding all bucket CORS and timeout issues.
 */
export async function uploadProductImageToStorage(
  productId: string,
  file: File,
  onProgress?: (progress: { percent: number; stage: string; stats?: { originalSize: string; optimizedSize: string } }) => void
): Promise<string> {
  const result = await processAndUploadImage(productId, file, 'products', onProgress);
  return result.url;
}

/**
 * Uploads/optimizes a store-settings image (such as store logo or banner) and returns the URL.
 */
export async function uploadStoreSettingsImage(
  fieldId: string,
  file: File,
  onProgress?: (progress: { percent: number; stage: string; stats?: { originalSize: string; optimizedSize: string } }) => void
): Promise<string> {
  const result = await processAndUploadImage(fieldId, file, 'settings', onProgress);
  return result.url;
}

/**
 * Specifically updates ONLY the product image for an existing product in Firestore.
 * Preserves all other product attributes (name, price, stock, category, order relations, etc.).
 */
export async function updateProductImageOnly(productId: string, newImageUrl: string): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, productId);
  try {
    // Check if doc exists in Firestore, or initialize it from INITIAL_PRODUCTS if first edit
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const initialItem = INITIAL_PRODUCTS.find((p) => p.id === productId);
      if (initialItem) {
        await setDoc(docRef, {
          ...initialItem,
          imageUrl: newImageUrl,
          updatedAt: new Date().toISOString(),
        });
        return;
      } else {
        // Fallback for custom added product
        await setDoc(
          docRef,
          {
            id: productId,
            imageUrl: newImageUrl,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        return;
      }
    }

    // Atomic update of only the imageUrl and updatedAt fields
    await updateDoc(docRef, {
      imageUrl: newImageUrl,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${PRODUCTS_COLLECTION}/${productId}`);
  }
}

/**
 * Removes or resets the custom image for a product.
 * Sets the image to the default realistic catalog image for that product item.
 */
export async function removeProductImage(productId: string, productName: string, categoryId: string): Promise<string> {
  const defaultImage = getProductImage(productId, productName, categoryId);
  await updateProductImageOnly(productId, defaultImage);
  return defaultImage;
}

/**
 * Deletes a product (Admin only).
 */
export async function deleteProduct(id: string): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${PRODUCTS_COLLECTION}/${id}`);
  }
}

/**
 * Re-seeds initial catalog if needed (e.g. from admin panel).
 */
export async function seedInitialProducts(): Promise<void> {
  const batch = writeBatch(db);
  for (const prod of INITIAL_PRODUCTS) {
    const docRef = doc(db, PRODUCTS_COLLECTION, prod.id);
    batch.set(docRef, {
      ...prod,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  for (const cat of INITIAL_CATEGORIES) {
    const catRef = doc(db, CATEGORIES_COLLECTION, cat.id);
    batch.set(catRef, cat);
  }
  const settingsRef = doc(db, SETTINGS_COLLECTION, 'store');
  batch.set(settingsRef, DEFAULT_STORE_SETTINGS, { merge: true });
  await batch.commit();
}

/**
 * Generates formatted human-readable order number: e.g. DWS-2026-00042
 */
export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `DWS-${year}-${randomNum}`;
}

/**
 * Recursively removes any `undefined` values and converts them to safe Firestore types.
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned as T;
  }
  return data;
}

/**
 * Creates an order in Firestore and decrements inventory.
 * Guarantees that optional fields like email, statusNotes, landmark are never undefined.
 */
export async function createOrder(
  orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  const now = new Date().toISOString();

  // Safely normalize address fields
  const safeAddress: CustomerAddress = {
    houseNumber: orderData.address?.houseNumber || '',
    street: orderData.address?.street || '',
    city: orderData.address?.city || '',
    state: orderData.address?.state || '',
    pincode: orderData.address?.pincode || '',
    landmark: orderData.address?.landmark ? String(orderData.address.landmark).trim() : '',
  };

  // Safely normalize order items
  const safeItems = (orderData.items || []).map((item) => ({
    productId: item.productId || '',
    productName: item.productName || '',
    price: Number(item.price) || 0,
    unit: item.unit || 'Piece',
    quantity: Number(item.quantity) || 1,
    total: Number(item.total) || (Number(item.price) * Number(item.quantity)),
    imageUrl: item.imageUrl || '',
  }));

  // Safely normalize entire order with fallback empty strings instead of undefined
  const finalOrder: Order = {
    id: orderId,
    orderNumber: orderData.orderNumber || generateOrderNumber(),
    customerId: orderData.customerId || 'guest',
    customerName: orderData.customerName || 'Customer',
    phone: orderData.phone || '',
    email: orderData.email ? String(orderData.email).trim() : '',
    address: safeAddress,
    items: safeItems,
    subtotal: Number(orderData.subtotal) || 0,
    deliveryCharge: 0,
    total: Number(orderData.subtotal) || 0,
    paymentMethod: orderData.paymentMethod || 'COD',
    paymentStatus: orderData.paymentStatus || 'pending',
    orderStatus: orderData.orderStatus || 'Pending',
    statusNotes: orderData.statusNotes ? String(orderData.statusNotes).trim() : 'Order placed via web storefront with 100% Free Delivery.',
    createdAt: now,
    updatedAt: now,
  };

  // Pass through deep sanitizer to eliminate any stray undefined properties
  const sanitizedPayload = sanitizeForFirestore(finalOrder);

  try {
    // 1. Create order document in Firestore
    await setDoc(orderRef, sanitizedPayload);

    // 2. Decrement inventory for each item
    for (const item of safeItems) {
      try {
        const prodRef = doc(db, PRODUCTS_COLLECTION, item.productId);
        await updateDoc(prodRef, {
          stock: increment(-item.quantity),
          updatedAt: now,
        });
      } catch (stockErr) {
        console.warn(`Stock decrement skipped for item ${item.productId}:`, stockErr);
      }
    }

    return finalOrder;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${ORDERS_COLLECTION}/${orderId}`);
  }
}

/**
 * Fetches orders for a specific customer.
 */
export async function getCustomerOrders(customerId: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where('customerId', '==', customerId)
    );
    const snap = await getDocs(q);
    const orders: Order[] = [];
    snap.forEach((d) => {
      orders.push(d.data() as Order);
    });
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, ORDERS_COLLECTION);
  }
}

/**
 * Fetches all orders (Admin only).
 */
export async function getAllOrders(): Promise<Order[]> {
  try {
    const snap = await getDocs(collection(db, ORDERS_COLLECTION));
    const orders: Order[] = [];
    snap.forEach((d) => {
      orders.push(d.data() as Order);
    });
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, ORDERS_COLLECTION);
  }
}

/**
 * Updates order status (Admin only).
 */
export async function updateOrderStatus(
  orderId: string,
  orderStatus: OrderStatus,
  statusNotes?: string
): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    const payload: Record<string, any> = {
      orderStatus,
      updatedAt: new Date().toISOString(),
    };
    if (statusNotes !== undefined) {
      payload.statusNotes = statusNotes;
    }
    await updateDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
  }
}

/**
 * Fetches a single order by ID.
 */
export async function getOrderById(orderId: string): Promise<Order | null> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as Order;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${ORDERS_COLLECTION}/${orderId}`);
  }
}

/**
 * Customer profile management.
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const docRef = doc(db, USERS_COLLECTION, userId);
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${USERS_COLLECTION}/${userId}`);
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const docRef = doc(db, USERS_COLLECTION, profile.userId);
  try {
    const payload = sanitizeForFirestore({
      ...profile,
      email: profile.email ? String(profile.email).trim() : '',
      phone: profile.phone ? String(profile.phone).trim() : '',
      updatedAt: new Date().toISOString(),
    });
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${USERS_COLLECTION}/${profile.userId}`);
  }
}

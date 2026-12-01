import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
} from 'firebase/firestore';
import {
  Product,
  Category,
  Order,
  Customer,
  StoreSettings,
  OrderStatus,
} from '@/types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
} from '@/lib/initialData';

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';
const ORDERS_COLLECTION = 'orders';
const CUSTOMERS_COLLECTION = 'customers';
const SETTINGS_COLLECTION = 'settings';
const SETTINGS_DOC_ID = 'store_config';
const MESSAGES_COLLECTION = 'messages';

// LocalStorage persistence keys so edits always save & reflect immediately
const LS_PRODUCTS_OVERRIDES = 'lola_products_overrides';
const LS_PRODUCTS_DELETED = 'lola_products_deleted';
const LS_CATEGORIES_OVERRIDES = 'lola_categories_overrides';
const LS_CATEGORIES_DELETED = 'lola_categories_deleted';
const LS_STORE_SETTINGS = 'lola_store_settings';
const LS_PROMOTIONS = 'lola_promotions';
const LS_TESTIMONIALS = 'lola_testimonials';
const LS_MESSAGES = 'lola_customer_messages';

export type MessageStatus = 'New' | 'In Progress' | 'Resolved';

export interface CustomerMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  preview: string;
  fullMessage: string;
  createdAt: string;
  status: MessageStatus;
  internalNotes?: string;
}

export interface PromoItem {
  id: string;
  code: string;
  discount: string;
  description: string;
  status: 'Active' | 'Scheduled' | 'Expired';
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  text: string;
  product: string;
  date: string;
  isPublished: boolean;
}

export const DEFAULT_PROMOS: PromoItem[] = [
  {
    id: 'p1',
    code: 'ZENLOLA10',
    discount: '10% OFF',
    description: 'Studio Launch special discount on all Buddha statues and incense burners.',
    status: 'Active',
  },
  {
    id: 'p2',
    code: 'ISLANDWIDEFREE',
    discount: 'Free Shipping',
    description: 'Complimentary Cash on Delivery delivery islandwide for orders above LKR 10,000.',
    status: 'Active',
  },
  {
    id: 'p3',
    code: 'GIFTBUNDLE15',
    discount: '15% OFF',
    description: 'Seasonal promotion on bundled gift sets and housewarming hampers.',
    status: 'Scheduled',
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Dilshan Perera',
    location: 'Colombo 07',
    rating: 5,
    text: 'The Serene Samadhi Buddha statue is breathtaking! The warm stone texture feels authentic and grounds our living room in so much tranquility. Cash on delivery was seamless.',
    product: 'Serene Samadhi Buddha Statue',
    date: '2 days ago',
    isPublished: true,
  },
  {
    id: 'rev-2',
    author: 'Sanduni Fernando',
    location: 'Negombo',
    rating: 5,
    text: 'Purchased the Incense Sanctuary for our yoga studio. Fast doorstep delivery within 24 hours. Beautiful organic craftsmanship, highly recommended!',
    product: 'Artisan Incense Sanctuary',
    date: '5 days ago',
    isPublished: true,
  },
  {
    id: 'rev-3',
    author: 'Anura Wickramasinghe',
    location: 'Kandy',
    rating: 5,
    text: 'Exceptional safe mineral wrapping. Even traveling all the way up to Kandy, the statue arrived in pristine condition. Proud to support Sri Lankan artisans.',
    product: 'Mindful Lotus Meditator',
    date: '1 week ago',
    isPublished: true,
  },
];

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('lola:store-updated'));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

// Helper to race promise against a fast timeout (e.g. 1.2s)
function withTimeout<T>(promise: Promise<T>, ms = 1200, fallbackVal: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallbackVal), ms)),
  ]);
}

function mergeProducts(base: Product[]): Product[] {
  if (typeof window === 'undefined') return base;
  const overrides = readLS<Record<string, Product>>(LS_PRODUCTS_OVERRIDES, {});
  const deleted = new Set(readLS<string[]>(LS_PRODUCTS_DELETED, []));

  const map = new Map<string, Product>();
  for (const p of base) {
    if (!deleted.has(p.id)) {
      map.set(p.id, p);
    }
  }
  for (const [id, p] of Object.entries(overrides)) {
    if (!deleted.has(id)) {
      map.set(id, p);
    }
  }
  return Array.from(map.values());
}

function mergeCategories(base: Category[]): Category[] {
  if (typeof window === 'undefined') return base;
  const overrides = readLS<Record<string, Category>>(LS_CATEGORIES_OVERRIDES, {});
  const deleted = new Set(readLS<string[]>(LS_CATEGORIES_DELETED, []));

  const map = new Map<string, Category>();
  for (const c of base) {
    if (!deleted.has(c.id)) {
      map.set(c.id, c);
    }
  }
  for (const [id, c] of Object.entries(overrides)) {
    if (!deleted.has(id)) {
      map.set(id, c);
    }
  }
  return Array.from(map.values());
}

// --- PRODUCTS ---
export async function getProducts(onlyPublished = false): Promise<Product[]> {
  const fallback = onlyPublished
    ? INITIAL_PRODUCTS.filter((p) => p.isPublished)
    : INITIAL_PRODUCTS;

  if (typeof window === 'undefined') {
    return fallback;
  }

  let baseProducts: Product[] = INITIAL_PRODUCTS;

  try {
    const fetchFirestore = async (): Promise<Product[]> => {
      const colRef = collection(db, PRODUCTS_COLLECTION);
      const q = onlyPublished
        ? query(colRef, where('isPublished', '==', true))
        : colRef;
      const snapshot = await getDocs(q);

      if (snapshot.empty) return INITIAL_PRODUCTS;

      const products: Product[] = [];
      snapshot.forEach((d) => {
        products.push({ id: d.id, ...(d.data() as Omit<Product, 'id'>) });
      });
      return products;
    };

    baseProducts = await withTimeout(fetchFirestore(), 1200, INITIAL_PRODUCTS);
  } catch (error) {
    console.warn('Firestore fetch fallback to initial dataset:', error);
    baseProducts = INITIAL_PRODUCTS;
  }

  const merged = mergeProducts(baseProducts);
  return onlyPublished ? merged.filter((p) => p.isPublished) : merged;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (typeof window !== 'undefined') {
    const deleted = readLS<string[]>(LS_PRODUCTS_DELETED, []);
    if (deleted.includes(id)) return null;
    const overrides = readLS<Record<string, Product>>(LS_PRODUCTS_OVERRIDES, {});
    if (overrides[id]) return overrides[id];
  }

  if (typeof window === 'undefined') {
    return INITIAL_PRODUCTS.find((p) => p.id === id) || null;
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const snapshot = await withTimeout(getDoc(docRef), 1200, null as any);
    if (snapshot && snapshot.exists()) {
      return { id: snapshot.id, ...(snapshot.data() as Omit<Product, 'id'>) };
    }
    return INITIAL_PRODUCTS.find((p) => p.id === id) || null;
  } catch (error) {
    console.warn('Firestore getProductById fallback:', error);
    return INITIAL_PRODUCTS.find((p) => p.id === id) || null;
  }
}

export async function saveProduct(product: Product): Promise<void> {
  const data: Product = {
    ...product,
    updatedAt: new Date().toISOString(),
  };

  // 1. Always persist locally first so edits never fail and reflect immediately on the site
  if (typeof window !== 'undefined') {
    const overrides = readLS<Record<string, Product>>(LS_PRODUCTS_OVERRIDES, {});
    overrides[data.id] = data;
    writeLS(LS_PRODUCTS_OVERRIDES, overrides);

    const deleted = readLS<string[]>(LS_PRODUCTS_DELETED, []);
    if (deleted.includes(data.id)) {
      writeLS(
        LS_PRODUCTS_DELETED,
        deleted.filter((d) => d !== data.id)
      );
    }
  }

  // 2. Sync to Firestore in background with fast timeout
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, data.id);
    await withTimeout(setDoc(docRef, data, { merge: true }), 1500, undefined);
  } catch (error) {
    console.warn('Firestore saveProduct fallback (saved locally):', error);
  }
}

export async function deleteProduct(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const overrides = readLS<Record<string, Product>>(LS_PRODUCTS_OVERRIDES, {});
    delete overrides[id];
    writeLS(LS_PRODUCTS_OVERRIDES, overrides);

    const deleted = readLS<string[]>(LS_PRODUCTS_DELETED, []);
    if (!deleted.includes(id)) {
      writeLS(LS_PRODUCTS_DELETED, [...deleted, id]);
    }
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    await withTimeout(deleteDoc(docRef), 1500, undefined);
  } catch (error) {
    console.warn('Firestore deleteProduct fallback (deleted locally):', error);
  }
}

// --- CATEGORIES ---
export async function getCategories(): Promise<Category[]> {
  if (typeof window === 'undefined') {
    return INITIAL_CATEGORIES;
  }

  let baseCats: Category[] = INITIAL_CATEGORIES;
  try {
    const fetchFirestore = async (): Promise<Category[]> => {
      const colRef = collection(db, CATEGORIES_COLLECTION);
      const snapshot = await getDocs(colRef);
      if (snapshot.empty) return INITIAL_CATEGORIES;
      const categories: Category[] = [];
      snapshot.forEach((d) => {
        categories.push({ id: d.id, ...(d.data() as Omit<Category, 'id'>) });
      });
      return categories;
    };
    baseCats = await withTimeout(fetchFirestore(), 1200, INITIAL_CATEGORIES);
  } catch (error) {
    console.warn('Categories fallback:', error);
    baseCats = INITIAL_CATEGORIES;
  }

  return mergeCategories(baseCats);
}

export async function saveCategory(category: Category): Promise<void> {
  if (typeof window !== 'undefined') {
    const overrides = readLS<Record<string, Category>>(LS_CATEGORIES_OVERRIDES, {});
    overrides[category.id] = category;
    writeLS(LS_CATEGORIES_OVERRIDES, overrides);

    const deleted = readLS<string[]>(LS_CATEGORIES_DELETED, []);
    if (deleted.includes(category.id)) {
      writeLS(
        LS_CATEGORIES_DELETED,
        deleted.filter((d) => d !== category.id)
      );
    }
  }

  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, category.id);
    await withTimeout(setDoc(docRef, category, { merge: true }), 1500, undefined);
  } catch (error) {
    console.warn('Firestore saveCategory fallback (saved locally):', error);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const overrides = readLS<Record<string, Category>>(LS_CATEGORIES_OVERRIDES, {});
    delete overrides[id];
    writeLS(LS_CATEGORIES_OVERRIDES, overrides);

    const deleted = readLS<string[]>(LS_CATEGORIES_DELETED, []);
    if (!deleted.includes(id)) {
      writeLS(LS_CATEGORIES_DELETED, [...deleted, id]);
    }
  }

  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    await withTimeout(deleteDoc(docRef), 1500, undefined);
  } catch (error) {
    console.warn('Firestore deleteCategory fallback (deleted locally):', error);
  }
}

// --- ORDERS ---
export async function createOrder(
  order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'statusHistory'>
): Promise<Order> {
  const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date().toISOString();

  const newOrder: Order = {
    ...order,
    id: orderId,
    orderNumber: orderId,
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        status: 'Pending',
        timestamp: now,
        note: 'Order placed by customer via Cash on Delivery (COD)',
      },
    ],
  };

  // Update local product stock overrides immediately
  if (typeof window !== 'undefined') {
    const overrides = readLS<Record<string, Product>>(LS_PRODUCTS_OVERRIDES, {});
    for (const item of newOrder.items) {
      const existing =
        overrides[item.productId] || INITIAL_PRODUCTS.find((p) => p.id === item.productId);
      if (existing) {
        overrides[item.productId] = {
          ...existing,
          stockQuantity: Math.max(0, (existing.stockQuantity ?? 10) - item.quantity),
          updatedAt: now,
        };
      }
    }
    writeLS(LS_PRODUCTS_OVERRIDES, overrides);
  }

  try {
    const firestoreWrite = async () => {
      const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
      await setDoc(orderDocRef, newOrder);

      for (const item of newOrder.items) {
        try {
          const prodRef = doc(db, PRODUCTS_COLLECTION, item.productId);
          const prodSnap = await getDoc(prodRef);
          if (prodSnap.exists()) {
            const currentStock = prodSnap.data().stockQuantity ?? 10;
            const newStock = Math.max(0, currentStock - item.quantity);
            await updateDoc(prodRef, { stockQuantity: newStock });
          }
        } catch (err) {
          console.warn('Could not update stock for item', item.productId, err);
        }
      }

      const customerPhone = newOrder.customer.phone.replace(/\s+/g, '');
      const customerDocRef = doc(db, CUSTOMERS_COLLECTION, customerPhone);
      const customerSnap = await getDoc(customerDocRef);

      if (customerSnap.exists()) {
        const existing = customerSnap.data() as Customer;
        await updateDoc(customerDocRef, {
          totalOrders: (existing.totalOrders || 1) + 1,
          totalSpent: (existing.totalSpent || 0) + newOrder.total,
          lastOrderDate: now,
          isRepeatCustomer: true,
          address: newOrder.customer.address,
          district: newOrder.customer.district,
        });
      } else {
        const newCustomer: Customer = {
          id: customerPhone,
          name: newOrder.customer.name,
          phone: newOrder.customer.phone,
          email: newOrder.customer.email,
          address: newOrder.customer.address,
          district: newOrder.customer.district,
          totalOrders: 1,
          totalSpent: newOrder.total,
          lastOrderDate: now,
          isRepeatCustomer: false,
        };
        await setDoc(customerDocRef, newCustomer);
      }
    };

    await Promise.race([
      firestoreWrite(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore write timeout')), 2000)),
    ]);
  } catch (error) {
    console.error('Error or timeout in createOrder Firestore write:', error);
    if (typeof window !== 'undefined') {
      const existingOrders: Order[] = JSON.parse(localStorage.getItem('lola_local_orders') || '[]');
      existingOrders.unshift(newOrder);
      localStorage.setItem('lola_local_orders', JSON.stringify(existingOrders));
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('lola:store-updated'));
  }

  return newOrder;
}

export async function getOrders(): Promise<Order[]> {
  try {
    const colRef = collection(db, ORDERS_COLLECTION);
    const q = query(colRef, orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q), 1500, null as any);

    const orders: Order[] = [];
    if (snapshot) {
      snapshot.forEach((d: any) => {
        orders.push({ id: d.id, ...(d.data() as Omit<Order, 'id'>) });
      });
    }

    if (typeof window !== 'undefined') {
      const localOrders: Order[] = JSON.parse(localStorage.getItem('lola_local_orders') || '[]');
      const combined = [...orders];
      for (const lo of localOrders) {
        if (!combined.some((o) => o.id === lo.id)) {
          combined.push(lo);
        }
      }
      return combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return orders;
  } catch (error) {
    console.warn('Orders fetch fallback:', error);
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('lola_local_orders') || '[]');
    }
    return [];
  }
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string,
  cancellationReason?: string
): Promise<void> {
  const now = new Date().toISOString();
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const snap = await withTimeout(getDoc(docRef), 1200, null as any);
    if (snap && snap.exists()) {
      const existing = snap.data() as Order;
      const history = existing.statusHistory || [];
      history.push({
        status: newStatus,
        timestamp: now,
        note: note || `Status updated to ${newStatus}`,
      });

      const updatePayload: Partial<Order> = {
        status: newStatus,
        updatedAt: now,
        statusHistory: history,
      };

      if (cancellationReason) {
        updatePayload.cancellationReason = cancellationReason;
      }
      if (newStatus === 'Delivered') {
        updatePayload.paymentStatus = 'Paid';
      }

      await withTimeout(updateDoc(docRef, updatePayload), 1200, undefined);
    }
  } catch (error) {
    console.error('Error updating order status in Firestore:', error);
  }

  if (typeof window !== 'undefined') {
    const localOrders: Order[] = JSON.parse(localStorage.getItem('lola_local_orders') || '[]');
    const updated = localOrders.map((o) => {
      if (o.id === orderId) {
        const history = o.statusHistory || [];
        history.push({
          status: newStatus,
          timestamp: now,
          note: note || `Status updated to ${newStatus}`,
        });
        return {
          ...o,
          status: newStatus,
          updatedAt: now,
          statusHistory: history,
          cancellationReason: cancellationReason || o.cancellationReason,
          paymentStatus: (newStatus === 'Delivered' ? 'Paid' : o.paymentStatus) as 'Pending' | 'Paid',
        };
      }
      return o;
    });
    localStorage.setItem('lola_local_orders', JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('lola:store-updated'));
  }
}

// --- CUSTOMERS ---
export async function getCustomers(): Promise<Customer[]> {
  try {
    const colRef = collection(db, CUSTOMERS_COLLECTION);
    const snapshot = await withTimeout(getDocs(colRef), 1200, null as any);
    if (!snapshot) return [];
    const list: Customer[] = [];
    snapshot.forEach((d: any) => {
      list.push({ id: d.id, ...(d.data() as Omit<Customer, 'id'>) });
    });
    return list;
  } catch (error) {
    console.warn('Customers fetch fallback:', error);
    return [];
  }
}

// --- SETTINGS ---
export async function getStoreSettings(): Promise<StoreSettings> {
  if (typeof window !== 'undefined') {
    const local = readLS<StoreSettings | null>(LS_STORE_SETTINGS, null);
    if (local) return local;
  }

  try {
    const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    const snap = await withTimeout(getDoc(docRef), 1200, null as any);
    if (snap && snap.exists()) {
      return snap.data() as StoreSettings;
    }
    return DEFAULT_STORE_SETTINGS;
  } catch (error) {
    console.warn('Store settings fallback:', error);
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  if (typeof window !== 'undefined') {
    writeLS(LS_STORE_SETTINGS, settings);
  }
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    await withTimeout(setDoc(docRef, settings, { merge: true }), 1500, undefined);
  } catch (error) {
    console.warn('Firestore saveStoreSettings fallback (saved locally):', error);
  }
}

// --- PROMOTIONS ---
export function getPromotions(): PromoItem[] {
  return readLS<PromoItem[]>(LS_PROMOTIONS, DEFAULT_PROMOS);
}

export function savePromotions(promos: PromoItem[]): void {
  writeLS(LS_PROMOTIONS, promos);
}

// --- TESTIMONIALS ---
export function getTestimonials(): ReviewItem[] {
  return readLS<ReviewItem[]>(LS_TESTIMONIALS, DEFAULT_REVIEWS);
}

export function saveTestimonials(reviews: ReviewItem[]): void {
  writeLS(LS_TESTIMONIALS, reviews);
}

// --- CUSTOMER MESSAGES ---
export async function getMessages(): Promise<CustomerMessage[]> {
  const localMessages = readLS<CustomerMessage[]>(LS_MESSAGES, []);
  if (typeof window === 'undefined') return localMessages;

  try {
    const colRef = collection(db, MESSAGES_COLLECTION);
    const q = query(colRef, orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q), 1200, null as any);
    if (snapshot) {
      const remote: CustomerMessage[] = [];
      snapshot.forEach((d: any) => {
        remote.push({ id: d.id, ...(d.data() as Omit<CustomerMessage, 'id'>) });
      });
      const map = new Map<string, CustomerMessage>();
      for (const m of remote) map.set(m.id, m);
      for (const m of localMessages) map.set(m.id, m); // local updates take precedence
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  } catch (err) {
    console.warn('Messages fetch fallback:', err);
  }

  return [...localMessages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function submitContactMessage(input: {
  name: string;
  email?: string;
  phone: string;
  subject?: string;
  message: string;
}): Promise<CustomerMessage> {
  const id = `msg-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const cleanMessage = input.message.trim();
  const newMsg: CustomerMessage = {
    id,
    name: input.name.trim(),
    email: input.email?.trim() || '',
    phone: input.phone.trim(),
    subject: input.subject?.trim() || `Inquiry from ${input.name.trim()}`,
    preview: cleanMessage.length > 140 ? `${cleanMessage.slice(0, 140)}...` : cleanMessage,
    fullMessage: cleanMessage,
    createdAt: new Date().toISOString(),
    status: 'New',
    internalNotes: '',
  };

  if (typeof window !== 'undefined') {
    const existing = readLS<CustomerMessage[]>(LS_MESSAGES, []);
    writeLS(LS_MESSAGES, [newMsg, ...existing]);
  }

  try {
    await withTimeout(setDoc(doc(db, MESSAGES_COLLECTION, id), newMsg), 1500, undefined);
  } catch (err) {
    console.warn('Firestore submitContactMessage fallback (saved locally):', err);
  }

  return newMsg;
}

export async function updateCustomerMessage(
  id: string,
  updates: Partial<Pick<CustomerMessage, 'status' | 'internalNotes'>>
): Promise<void> {
  if (typeof window !== 'undefined') {
    const existing = readLS<CustomerMessage[]>(LS_MESSAGES, []);
    const next = existing.map((m) => (m.id === id ? { ...m, ...updates } : m));
    writeLS(LS_MESSAGES, next);
  }

  try {
    await withTimeout(updateDoc(doc(db, MESSAGES_COLLECTION, id), updates), 1500, undefined);
  } catch (err) {
    console.warn('Firestore updateCustomerMessage fallback (saved locally):', err);
  }
}

export async function deleteCustomerMessage(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const existing = readLS<CustomerMessage[]>(LS_MESSAGES, []);
    writeLS(
      LS_MESSAGES,
      existing.filter((m) => m.id !== id)
    );
  }

  try {
    await withTimeout(deleteDoc(doc(db, MESSAGES_COLLECTION, id)), 1500, undefined);
  } catch (err) {
    console.warn('Firestore deleteCustomerMessage fallback:', err);
  }
}

// --- SEED DATABASE UTILITY ---
export async function seedDatabase(): Promise<{ success: boolean; message: string }> {
  try {
    for (const cat of INITIAL_CATEGORIES) {
      await setDoc(doc(db, CATEGORIES_COLLECTION, cat.id), cat, { merge: true });
    }
    for (const prod of INITIAL_PRODUCTS) {
      await setDoc(doc(db, PRODUCTS_COLLECTION, prod.id), prod, { merge: true });
    }
    await setDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), DEFAULT_STORE_SETTINGS, { merge: true });

    return {
      success: true,
      message: `Successfully seeded ${INITIAL_CATEGORIES.length} categories, ${INITIAL_PRODUCTS.length} products, and store settings into Firebase!`,
    };
  } catch (error: any) {
    console.error('Error seeding database:', error);
    return {
      success: false,
      message: error?.message || 'Failed to seed database to Firestore.',
    };
  }
}

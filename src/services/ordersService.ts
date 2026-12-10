import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminDatabaseRecord,
  InquiryFormValues,
  InquiryRecord,
  OrderPayload,
  OrderRecord,
  OrderStatus,
  StoreConfig,
  UserProfile,
} from '../types/perfume';
import {
  DEFAULT_STORE_CONFIG,
  generateSafeDocId,
  isOwnerEmail,
  isValidEmailFormat,
  isValidPersonName,
  isValidPhoneFormat,
  OWNER_EMAIL,
} from '../utils/commerce';

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (value && typeof value === 'object' && 'toMillis' in value && typeof value.toMillis === 'function') {
    return value.toMillis();
  }
  return Date.now();
}

export async function ensureFreshVerifiedToken(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims.email_verified !== true) {
      await user.getIdToken(true);
    }
    return true;
  } catch {
    return false;
  }
}

export async function submitCustomerOrder(payload: OrderPayload): Promise<string> {
  const orderId = generateSafeDocId('ord');
  const path = `orders/${orderId}`;
  const currentUid = auth.currentUser?.uid ?? '';
  try {
    await setDoc(doc(db, 'orders', orderId), {
      ...payload,
      userId: currentUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactInquiry(payload: InquiryFormValues): Promise<string> {
  const inquiryId = generateSafeDocId('inq');
  const path = `inquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      ...payload,
      status: 'nuevo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncOwnerAdminRecord(user: User): Promise<AdminDatabaseRecord | null> {
  if (!isOwnerEmail(user.email, user.emailVerified)) {
    return null;
  }

  const ref = doc(db, 'admins', user.uid);
  const path = `admins/${user.uid}`;

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        email: OWNER_EMAIL,
        role: 'owner',
        exclusiveAccess: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const updatedSnap = await getDoc(ref);
    const data = updatedSnap.data();
    if (!data) return null;
    return {
      uid: updatedSnap.id,
      email: String(data.email ?? OWNER_EMAIL),
      role: 'owner',
      exclusiveAccess: Boolean(data.exclusiveAccess),
      createdAtMs: timestampToMs(data.createdAt),
      updatedAtMs: timestampToMs(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeStoreConfig(onData: (config: StoreConfig) => void): () => void {
  const ref = doc(db, 'adminSettings', 'store_config');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_STORE_CONFIG);
        return;
      }
      const data = snap.data();
      onData({
        freeShippingThreshold: Number(
          data.freeShippingThreshold ?? DEFAULT_STORE_CONFIG.freeShippingThreshold
        ),
        standardShippingCost: Number(
          data.standardShippingCost ?? DEFAULT_STORE_CONFIG.standardShippingCost
        ),
        deliveryNotice: String(data.deliveryNotice ?? DEFAULT_STORE_CONFIG.deliveryNotice),
        updatedAtMs: timestampToMs(data.updatedAt),
      });
    },
    () => {
      onData(DEFAULT_STORE_CONFIG);
    }
  );
}

export async function saveStoreConfig(
  config: Pick<StoreConfig, 'freeShippingThreshold' | 'standardShippingCost' | 'deliveryNotice'>
): Promise<void> {
  const ref = doc(db, 'adminSettings', 'store_config');
  const path = 'adminSettings/store_config';
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        freeShippingThreshold: config.freeShippingThreshold,
        standardShippingCost: config.standardShippingCost,
        deliveryNotice: config.deliveryNotice,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        freeShippingThreshold: config.freeShippingThreshold,
        standardShippingCost: config.standardShippingCost,
        deliveryNotice: config.deliveryNotice,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeOwnerOrders(
  onData: (orders: OrderRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const user = auth.currentUser;
  if (!user || !isOwnerEmail(user.email, user.emailVerified)) {
    return () => {};
  }

  const ordersQuery = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const records: OrderRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          orderCode: String(data.orderCode ?? ''),
          userId: typeof data.userId === 'string' ? data.userId : '',
          customerName: String(data.customerName ?? ''),
          customerPhone: String(data.customerPhone ?? ''),
          customerEmail: String(data.customerEmail ?? ''),
          shippingAddress: String(data.shippingAddress ?? ''),
          city: String(data.city ?? ''),
          paymentMethod: data.paymentMethod ?? 'contra_entrega',
          notes: String(data.notes ?? ''),
          items: Array.isArray(data.items) ? data.items : [],
          subtotal: Number(data.subtotal ?? 0),
          shippingCost: Number(data.shippingCost ?? 0),
          total: Number(data.total ?? 0),
          status: data.status ?? 'pendiente',
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchCustomerUserProfile(uid: string): Promise<UserProfile | null> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || !currentUser.emailVerified) {
    return null;
  }
  await ensureFreshVerifiedToken(currentUser);
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    const fam = String(data.preferredFamily ?? 'Oud');
    const preferredFamily: UserProfile['preferredFamily'] =
      fam === 'Ámbar y Especias' || fam === 'Rosa de Taif' || fam === 'Almizcle' ? fam : 'Oud';

    return {
      fullName: String(data.fullName ?? ''),
      phone: String(data.phone ?? ''),
      email: String(data.email ?? currentUser.email ?? ''),
      shippingAddress: String(data.shippingAddress ?? ''),
      city: String(data.city ?? ''),
      preferredFamily,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncCustomerUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || !currentUser.emailVerified) {
    return;
  }
  await ensureFreshVerifiedToken(currentUser);

  const fullName = (profile.fullName || currentUser.displayName || '').trim().slice(0, 100);
  const email = (profile.email || currentUser.email || '').trim().toLowerCase().slice(0, 120);
  const rawPhone = profile.phone.trim().slice(0, 30);
  const phone = rawPhone === '' || isValidPhoneFormat(rawPhone) ? rawPhone : '';
  const shippingAddress = profile.shippingAddress.trim().slice(0, 250);
  const city = profile.city.trim().slice(0, 80);

  if (!isValidPersonName(fullName) || !isValidEmailFormat(email)) {
    return;
  }

  const ref = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        fullName,
        phone,
        email,
        shippingAddress,
        city,
        preferredFamily: profile.preferredFamily,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        fullName,
        phone,
        email,
        shippingAddress,
        city,
        preferredFamily: profile.preferredFamily,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCustomerOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void
): () => void {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || !currentUser.emailVerified) {
    return () => {};
  }

  const customerOrdersQuery = query(
    collection(db, 'orders'),
    where('userId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    customerOrdersQuery,
    (snapshot) => {
      const records: OrderRecord[] = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            orderCode: String(data.orderCode ?? ''),
            userId: typeof data.userId === 'string' ? data.userId : uid,
            customerName: String(data.customerName ?? ''),
            customerPhone: String(data.customerPhone ?? ''),
            customerEmail: String(data.customerEmail ?? ''),
            shippingAddress: String(data.shippingAddress ?? ''),
            city: String(data.city ?? ''),
            paymentMethod: data.paymentMethod ?? 'contra_entrega',
            notes: String(data.notes ?? ''),
            items: Array.isArray(data.items) ? data.items : [],
            subtotal: Number(data.subtotal ?? 0),
            shippingCost: Number(data.shippingCost ?? 0),
            total: Number(data.total ?? 0),
            status: data.status ?? 'pendiente',
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(records);
    },
    () => {
      onData([]);
    }
  );
}

export function subscribeOwnerInquiries(
  onData: (inquiries: InquiryRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const user = auth.currentUser;
  if (!user || !isOwnerEmail(user.email, user.emailVerified)) {
    return () => {};
  }

  const inquiriesQuery = query(
    collection(db, 'inquiries'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    inquiriesQuery,
    (snapshot) => {
      const records: InquiryRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          contactInfo: String(data.contactInfo ?? ''),
          subject: String(data.subject ?? ''),
          message: String(data.message ?? ''),
          status: data.status === 'respondido' ? 'respondido' : 'nuevo',
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderRecord(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'nuevo' | 'respondido'
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryRecord(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

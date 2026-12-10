import {
  CartItem,
  DateFilterRange,
  InquiryFormValues,
  OrderFormValues,
  OrderPayload,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  StoreConfig,
  UserProfile,
} from '../types/perfume';

export const OWNER_EMAIL = 'gabrieljiron22@gmail.com';
export const FREE_SHIPPING_THRESHOLD = 120;
export const STANDARD_SHIPPING_COST = 8;

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  standardShippingCost: STANDARD_SHIPPING_COST,
  deliveryNotice: 'Envíos nacionales e internacionales con empaque protegido',
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_CHARS_REGEX = /^[+]?[0-9\s\-().]{8,30}$/;
const PERSON_NAME_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]{2,100}$/;

export function isValidEmailFormat(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 120) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function isValidPhoneFormat(value: string): boolean {
  const trimmed = value.trim();
  if (!PHONE_CHARS_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function isValidPersonName(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 100) return false;
  return PERSON_NAME_REGEX.test(trimmed) && /[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(trimmed);
}

export function isValidContactInfo(value: string): boolean {
  const trimmed = value.trim();
  return isValidEmailFormat(trimmed) || isValidPhoneFormat(trimmed);
}

export interface CartTotals {
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
  itemCount: number;
  freeShippingThreshold: number;
}

export function calculateCartTotals(
  items: CartItem[],
  config: Pick<StoreConfig, 'freeShippingThreshold' | 'standardShippingCost'> = DEFAULT_STORE_CONFIG
): CartTotals {
  const threshold = Math.max(0, Number(config.freeShippingThreshold) || 0);
  const standardFee = Math.max(0, Number(config.standardShippingCost) || 0);

  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0
  );
  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);

  if (roundedSubtotal === 0) {
    return {
      subtotal: 0,
      shippingCost: 0,
      total: 0,
      freeShippingRemaining: threshold,
      itemCount: 0,
      freeShippingThreshold: threshold,
    };
  }

  const shippingCost = roundedSubtotal >= threshold ? 0 : standardFee;
  const total = Math.round((roundedSubtotal + shippingCost) * 100) / 100;
  const freeShippingRemaining = Math.max(
    0,
    Math.round((threshold - roundedSubtotal) * 100) / 100
  );

  return {
    subtotal: roundedSubtotal,
    shippingCost,
    total,
    freeShippingRemaining,
    itemCount,
    freeShippingThreshold: threshold,
  };
}

export function generateOrderCode(randomFn: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(randomFn() * alphabet.length) % alphabet.length;
    suffix += alphabet[idx];
  }
  return `GYC-${suffix}`;
}

export function generateSafeDocId(prefix: string, randomFn: () => number = Math.random): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'doc';
  const ts = Date.now().toString(36);
  const rand = Math.floor(randomFn() * 1e9)
    .toString(36)
    .padStart(6, '0');
  return `${safePrefix}_${ts}_${rand}`.slice(0, 64);
}

export function isOwnerEmail(email?: string | null, emailVerified?: boolean | null): boolean {
  if (!email || !emailVerified) return false;
  return email.trim().toLowerCase() === OWNER_EMAIL;
}

export interface AdminLoginValidationResult {
  valid: boolean;
  errors: {
    email?: string;
    password?: string;
  };
  normalizedEmail: string;
}

export function validateAdminLoginForm(
  email: string,
  password: string
): AdminLoginValidationResult {
  const errors: { email?: string; password?: string } = {};
  const normalizedEmail = email.trim().toLowerCase();

  if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Ingresa un correo electrónico con formato válido (ej. nombre@correo.com).';
  }

  if (password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  } else if (password.length > 128) {
    errors.password = 'La contraseña supera la longitud permitida.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail,
  };
}

export interface OrderValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof OrderFormValues | 'items', string>>;
  payload?: OrderPayload;
}

export function validateOrderForm(
  values: OrderFormValues,
  items: CartItem[],
  orderCode: string = generateOrderCode(),
  shippingConfig: Pick<StoreConfig, 'freeShippingThreshold' | 'standardShippingCost'> = DEFAULT_STORE_CONFIG
): OrderValidationResult {
  const errors: Partial<Record<keyof OrderFormValues | 'items', string>> = {};

  const customerName = values.customerName.trim().slice(0, 100);
  const customerPhone = values.customerPhone.trim().slice(0, 30);
  const customerEmail = values.customerEmail.trim().toLowerCase().slice(0, 120);
  const shippingAddress = values.shippingAddress.trim().slice(0, 250);
  const city = values.city.trim().slice(0, 80);
  const notes = values.notes.trim().slice(0, 500);
  const paymentMethod: PaymentMethod = values.paymentMethod;

  if (items.length === 0) {
    errors.items = 'Tu bolsa está vacía. Agrega al menos un perfume antes de confirmar.';
  } else if (items.length > 10) {
    errors.items = 'El pedido supera el máximo de 10 líneas por orden.';
  }

  if (!isValidPersonName(customerName)) {
    errors.customerName = 'Ingresa un nombre completo válido (solo letras, mínimo 2 caracteres).';
  }
  if (!isValidPhoneFormat(customerPhone)) {
    errors.customerPhone =
      'Ingresa un número válido de 8 a 15 dígitos (ej. 8398-0291 o +505 8398-0291).';
  }
  if (customerEmail.length > 0 && !isValidEmailFormat(customerEmail)) {
    errors.customerEmail = 'El formato del correo electrónico no es válido (ej. nombre@correo.com).';
  }
  if (shippingAddress.length < 5 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(shippingAddress)) {
    errors.shippingAddress = 'Ingresa una dirección de entrega clara (mínimo 5 caracteres).';
  }
  if (city.length < 2 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]{2,}/.test(city)) {
    errors.city = 'Indica una ciudad o municipio válido.';
  }
  if (!['contra_entrega', 'transferencia', 'whatsapp'].includes(paymentMethod)) {
    errors.paymentMethod = 'Selecciona un método de pago válido.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const sanitizedItems = items.slice(0, 10).map((item) => ({
    perfumeId: item.perfumeId.trim().slice(0, 60),
    name: item.name.trim().slice(0, 80),
    volume: item.volume.trim().slice(0, 20),
    quantity: Math.min(20, Math.max(1, Math.round(item.quantity))),
    unitPrice: Math.round(item.unitPrice * 100) / 100,
  }));

  const totals = calculateCartTotals(
    sanitizedItems.map((i) => ({
      perfumeId: i.perfumeId,
      name: i.name,
      volume: i.volume,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
    shippingConfig
  );

  return {
    valid: true,
    errors: {},
    payload: {
      orderCode,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      city,
      paymentMethod,
      notes,
      items: sanitizedItems,
      subtotal: totals.subtotal,
      shippingCost: totals.shippingCost,
      total: totals.total,
      status: 'pendiente',
    },
  };
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormValues, string>>;
  payload?: InquiryFormValues;
}

export function validateInquiryForm(values: InquiryFormValues): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormValues, string>> = {};
  const name = values.name.trim().slice(0, 100);
  const contactInfo = values.contactInfo.trim().slice(0, 120);
  const subject = values.subject.trim().slice(0, 120);
  const message = values.message.trim().slice(0, 1000);

  if (!isValidPersonName(name)) {
    errors.name = 'Ingresa tu nombre completo (solo letras, mínimo 2 caracteres).';
  }
  if (!isValidContactInfo(contactInfo)) {
    errors.contactInfo =
      'Ingresa un teléfono válido (8–15 dígitos) o un correo electrónico válido.';
  }
  if (subject.length < 2) {
    errors.subject = 'Escribe un asunto breve (mínimo 2 caracteres).';
  }
  if (message.length < 5) {
    errors.message = 'Cuéntanos tu consulta (mínimo 5 caracteres).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    payload: {
      name,
      contactInfo: isValidEmailFormat(contactInfo) ? contactInfo.toLowerCase() : contactInfo,
      subject,
      message,
    },
  };
}

export interface UserProfileValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof UserProfile, string>>;
  profile?: UserProfile;
}

export function validateUserProfileForm(values: UserProfile): UserProfileValidationResult {
  const errors: Partial<Record<keyof UserProfile, string>> = {};
  const fullName = values.fullName.trim().slice(0, 100);
  const phone = values.phone.trim().slice(0, 30);
  const email = values.email.trim().toLowerCase().slice(0, 120);
  const shippingAddress = values.shippingAddress.trim().slice(0, 250);
  const city = values.city.trim().slice(0, 80);

  if (!isValidPersonName(fullName)) {
    errors.fullName = 'Ingresa tu nombre completo (solo letras, mínimo 2 caracteres).';
  }
  if (!isValidPhoneFormat(phone)) {
    errors.phone = 'Ingresa un teléfono válido de 8 a 15 dígitos (ej. 8398-0291).';
  }
  if (!isValidEmailFormat(email)) {
    errors.email = 'Ingresa un correo electrónico válido (ej. cliente@correo.com).';
  }
  if (shippingAddress.length < 5 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(shippingAddress)) {
    errors.shippingAddress = 'Ingresa una dirección de entrega válida (mínimo 5 caracteres).';
  }
  if (city.length < 2 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]{2,}/.test(city)) {
    errors.city = 'Ingresa una ciudad o municipio válido.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    profile: {
      fullName,
      phone,
      email,
      shippingAddress,
      city,
      preferredFamily: values.preferredFamily,
    },
  };
}

export function isValidShippingAddress(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 250) return false;
  return /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(trimmed);
}

export function isValidCity(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 80) return false;
  return /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]{2,80}$/.test(trimmed) && /[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}/.test(trimmed);
}

export function getPasswordStrengthChecks(password: string): {
  minLength: boolean;
  hasLetter: boolean;
  hasDigit: boolean;
  noSpaces: boolean;
  maxLengthOk: boolean;
  isValid: boolean;
} {
  const minLength = password.length >= 6;
  const maxLengthOk = password.length <= 128;
  const hasLetter = /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(password);
  const hasDigit = /\d/.test(password);
  const noSpaces = !/\s/.test(password);
  return {
    minLength,
    hasLetter,
    hasDigit,
    noSpaces,
    maxLengthOk,
    isValid: minLength && maxLengthOk && hasLetter && hasDigit && noSpaces,
  };
}

export interface UserRegisterFormValues {
  fullName: string;
  phone: string;
  email: string;
  shippingAddress?: string;
  city?: string;
  preferredFamily?: UserProfile['preferredFamily'];
  password: string;
  confirmPassword: string;
  requireAddressFields?: boolean;
  acceptedTerms?: boolean;
}

export interface UserRegisterValidationResult {
  valid: boolean;
  errors: Partial<
    Record<
      | 'fullName'
      | 'phone'
      | 'email'
      | 'shippingAddress'
      | 'city'
      | 'password'
      | 'confirmPassword'
      | 'acceptedTerms',
      string
    >
  >;
  normalizedEmail: string;
  sanitizedFullName: string;
  sanitizedPhone: string;
  sanitizedAddress: string;
  sanitizedCity: string;
  preferredFamily: UserProfile['preferredFamily'];
}

export function validateUserRegisterForm(
  values: UserRegisterFormValues
): UserRegisterValidationResult {
  const errors: UserRegisterValidationResult['errors'] = {};
  const sanitizedFullName = values.fullName.trim().slice(0, 100);
  const sanitizedPhone = values.phone.trim().slice(0, 30);
  const normalizedEmail = values.email.trim().toLowerCase().slice(0, 120);
  const sanitizedAddress = (values.shippingAddress ?? '').trim().slice(0, 250);
  const sanitizedCity = (values.city ?? '').trim().slice(0, 80);
  const preferredFamily: UserProfile['preferredFamily'] =
    values.preferredFamily ?? 'Oud';

  if (!isValidPersonName(sanitizedFullName)) {
    errors.fullName = 'Ingresa tu nombre completo (solo letras, mínimo 2 caracteres).';
  }
  if (!isValidPhoneFormat(sanitizedPhone)) {
    errors.phone = 'Ingresa un teléfono válido de 8 a 15 dígitos (ej. 8398-0291).';
  }
  if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Ingresa un correo electrónico válido (ej. cliente@correo.com).';
  }

  if (values.requireAddressFields) {
    if (!isValidShippingAddress(sanitizedAddress)) {
      errors.shippingAddress = 'Ingresa una dirección de entrega clara (mínimo 5 caracteres).';
    }
    if (!isValidCity(sanitizedCity)) {
      errors.city = 'Ingresa una ciudad o municipio válido (solo letras, mínimo 2 caracteres).';
    }
  } else {
    if (sanitizedAddress.length > 0 && !isValidShippingAddress(sanitizedAddress)) {
      errors.shippingAddress = 'La dirección debe tener al menos 5 caracteres claros.';
    }
    if (sanitizedCity.length > 0 && !isValidCity(sanitizedCity)) {
      errors.city = 'Ingresa una ciudad válida (solo letras, mínimo 2 caracteres).';
    }
  }

  const pwdCheck = getPasswordStrengthChecks(values.password);
  if (!pwdCheck.minLength) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  } else if (!pwdCheck.maxLengthOk) {
    errors.password = 'La contraseña supera el límite permitido (128 caracteres).';
  } else if (!pwdCheck.noSpaces) {
    errors.password = 'La contraseña no debe contener espacios.';
  } else if (!pwdCheck.hasLetter || !pwdCheck.hasDigit) {
    errors.password = 'Incluye al menos una letra y un número en tu contraseña.';
  }

  if (values.confirmPassword.length === 0) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  if (values.acceptedTerms === false) {
    errors.acceptedTerms = 'Debes aceptar el manejo de datos para crear tu cuenta.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail,
    sanitizedFullName,
    sanitizedPhone,
    sanitizedAddress,
    sanitizedCity,
    preferredFamily,
  };
}

export function mergeCustomerOrderHistory(
  cloudOrders: OrderRecord[],
  localOrders: Array<OrderPayload & { createdAtMs: number }>
): Array<OrderPayload & { createdAtMs: number; id?: string }> {
  const byCode = new Map<string, OrderPayload & { createdAtMs: number; id?: string }>();

  for (const localOrd of localOrders) {
    if (localOrd.orderCode) {
      byCode.set(localOrd.orderCode, localOrd);
    }
  }
  for (const cloudOrd of cloudOrders) {
    if (cloudOrd.orderCode) {
      byCode.set(cloudOrd.orderCode, cloudOrd);
    }
  }

  return Array.from(byCode.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export function validateStoreConfigInput(
  input: Pick<StoreConfig, 'freeShippingThreshold' | 'standardShippingCost' | 'deliveryNotice'>
): {
  valid: boolean;
  errors: Partial<Record<'freeShippingThreshold' | 'standardShippingCost' | 'deliveryNotice', string>>;
  config?: Omit<StoreConfig, 'updatedAtMs'>;
} {
  const errors: Partial<
    Record<'freeShippingThreshold' | 'standardShippingCost' | 'deliveryNotice', string>
  > = {};
  const threshold = Number(input.freeShippingThreshold);
  const shippingCost = Number(input.standardShippingCost);
  const deliveryNotice = input.deliveryNotice.trim().slice(0, 160);

  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 5000) {
    errors.freeShippingThreshold = 'Ingresa un monto entre $0 y $5,000.';
  }
  if (!Number.isFinite(shippingCost) || shippingCost < 0 || shippingCost > 500) {
    errors.standardShippingCost = 'Ingresa un costo de envío entre $0 y $500.';
  }
  if (deliveryNotice.length > 160) {
    errors.deliveryNotice = 'El aviso no puede superar los 160 caracteres.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    config: {
      freeShippingThreshold: Math.round(threshold * 100) / 100,
      standardShippingCost: Math.round(shippingCost * 100) / 100,
      deliveryNotice,
    },
  };
}

export function filterOrders(
  orders: OrderRecord[],
  options: {
    status: OrderStatus | 'todos';
    search: string;
    dateRange?: DateFilterRange;
    paymentMethod?: PaymentMethod | 'todos';
    nowMs?: number;
  }
): OrderRecord[] {
  const q = options.search.trim().toLowerCase();
  const nowMs = options.nowMs ?? Date.now();
  const dateRange = options.dateRange ?? 'todos';
  const paymentFilter = options.paymentMethod ?? 'todos';

  let cutoffMs = 0;
  if (dateRange === 'hoy') {
    const startOfDay = new Date(nowMs);
    startOfDay.setHours(0, 0, 0, 0);
    cutoffMs = startOfDay.getTime();
  } else if (dateRange === 'semana') {
    cutoffMs = nowMs - 7 * 24 * 60 * 60 * 1000;
  } else if (dateRange === 'mes') {
    cutoffMs = nowMs - 30 * 24 * 60 * 60 * 1000;
  }

  return orders.filter((order) => {
    if (options.status !== 'todos' && order.status !== options.status) {
      return false;
    }
    if (paymentFilter !== 'todos' && order.paymentMethod !== paymentFilter) {
      return false;
    }
    if (cutoffMs > 0 && order.createdAtMs < cutoffMs) {
      return false;
    }
    if (!q) return true;
    const itemMatch = order.items.some((item) =>
      `${item.name} ${item.volume}`.toLowerCase().includes(q)
    );
    return (
      order.orderCode.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerPhone.toLowerCase().includes(q) ||
      order.customerEmail.toLowerCase().includes(q) ||
      order.city.toLowerCase().includes(q) ||
      itemMatch
    );
  });
}

export interface OrderMetrics {
  totalOrders: number;
  pendingCount: number;
  inProgressCount: number;
  deliveredCount: number;
  activeRevenue: number;
  deliveredRevenue: number;
}

export function computeOrderMetrics(orders: OrderRecord[]): OrderMetrics {
  return orders.reduce<OrderMetrics>(
    (acc, order) => {
      acc.totalOrders += 1;
      if (order.status === 'pendiente') acc.pendingCount += 1;
      if (order.status === 'confirmado' || order.status === 'enviado') acc.inProgressCount += 1;
      if (order.status === 'entregado') {
        acc.deliveredCount += 1;
        acc.deliveredRevenue = Math.round((acc.deliveredRevenue + order.total) * 100) / 100;
      }
      if (order.status !== 'cancelado') {
        acc.activeRevenue = Math.round((acc.activeRevenue + order.total) * 100) / 100;
      }
      return acc;
    },
    {
      totalOrders: 0,
      pendingCount: 0,
      inProgressCount: 0,
      deliveredCount: 0,
      activeRevenue: 0,
      deliveredRevenue: 0,
    }
  );
}

export interface TopPerfumeDemand {
  perfumeId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export function computeTopPerfumes(orders: OrderRecord[]): TopPerfumeDemand[] {
  const map = new Map<string, TopPerfumeDemand>();
  for (const order of orders) {
    if (order.status === 'cancelado') continue;
    for (const item of order.items) {
      const existing = map.get(item.perfumeId);
      const lineRevenue = item.unitPrice * item.quantity;
      if (existing) {
        existing.unitsSold += item.quantity;
        existing.revenue = Math.round((existing.revenue + lineRevenue) * 100) / 100;
      } else {
        map.set(item.perfumeId, {
          perfumeId: item.perfumeId,
          name: item.name,
          unitsSold: item.quantity,
          revenue: Math.round(lineRevenue * 100) / 100,
        });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue);
}

export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case 'pendiente':
      return 'confirmado';
    case 'confirmado':
      return 'enviado';
    case 'enviado':
      return 'entregado';
    default:
      return null;
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders: OrderRecord[]): string {
  const headers = [
    'Codigo',
    'Fecha',
    'Estado',
    'Cliente',
    'Telefono',
    'Correo',
    'Ciudad',
    'Direccion',
    'Perfumes',
    'MetodoPago',
    'Subtotal',
    'Envio',
    'Total',
    'Notas',
  ];

  const rows = orders.map((order) => {
    const perfumesSummary = order.items
      .map((item) => `${item.name} (${item.volume}) x${item.quantity}`)
      .join(' | ');
    return [
      order.orderCode,
      formatOrderDate(order.createdAtMs),
      formatOrderStatusLabel(order.status),
      order.customerName,
      order.customerPhone,
      order.customerEmail || '',
      order.city,
      order.shippingAddress,
      perfumesSummary,
      formatPaymentMethodLabel(order.paymentMethod),
      order.subtotal.toFixed(2),
      order.shippingCost.toFixed(2),
      order.total.toFixed(2),
      order.notes || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatOrderDate(ms: number): string {
  if (!ms) return 'Recién creado';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'contra_entrega':
      return 'Pago contra entrega';
    case 'transferencia':
      return 'Transferencia bancaria';
    case 'whatsapp':
      return 'Acordar por WhatsApp';
  }
}

export function formatOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'pendiente':
      return 'Pendiente';
    case 'confirmado':
      return 'Confirmado';
    case 'enviado':
      return 'Enviado';
    case 'entregado':
      return 'Entregado';
    case 'cancelado':
      return 'Cancelado';
  }
}

export function buildWhatsAppOrderUrl(order: OrderPayload, whatsappRaw: string): string {
  const itemsText = order.items
    .map((item) => `- ${item.name} (${item.volume}) x${item.quantity}: ${formatCurrency(item.unitPrice * item.quantity)}`)
    .join('\n');
  const message = [
    `Hola GyC Perfumes Árabes, acabo de realizar el pedido *${order.orderCode}*:`,
    itemsText,
    `Total: ${formatCurrency(order.total)}`,
    `Nombre: ${order.customerName}`,
    `Ciudad: ${order.city}`,
  ].join('\n');
  return `https://wa.me/${whatsappRaw}?text=${encodeURIComponent(message)}`;
}

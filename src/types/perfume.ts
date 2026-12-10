export type PerfumeBrand =
  | 'Todas'
  | 'Club de Nuit'
  | 'Hawas'
  | 'Lattafa'
  | 'Otras Casas Árabes';

export type PerfumeFamily =
  | 'Todos'
  | 'Oud'
  | 'Ámbar y Especias'
  | 'Fresco y Acuático'
  | 'Floral y Almizcle'
  | 'Dulce y Vainilla';

export type PreferredScentFamily = 'Oud' | 'Ámbar y Especias' | 'Rosa de Taif' | 'Almizcle';

export type StorePageRoute = 'inicio' | 'perfumes' | 'vision' | 'contacto' | 'admin';

export type BottleVisualStyle =
  | 'obsidian-chain'
  | 'sapphire-faceted'
  | 'silver-ice'
  | 'champagne-gold'
  | 'ruby-crystal'
  | 'midnight-slate'
  | 'hawas-cobalt'
  | 'hawas-glacier'
  | 'hawas-obsidian'
  | 'hawas-crimson'
  | 'leather-bronze'
  | 'decanter-amber'
  | 'decanter-espresso'
  | 'asad-indigo'
  | 'asad-turquoise'
  | 'asad-bronze'
  | 'oud-glory-black'
  | 'oud-amethyst'
  | 'oud-ivory'
  | 'oud-garnet'
  | 'yara-ivory'
  | 'yara-mango'
  | 'yara-blush'
  | 'yara-white'
  | 'fakhar-silver'
  | 'maahir-chrome'
  | 'nebras-navy'
  | 'fursan-knight'
  | 'eclaire-cream'
  | 'ramz-steel'
  | 'afnan-midnight'
  | 'turathi-cobalt'
  | 'haramain-gold';

export interface PerfumeSizeOption {
  volume: string;
  price: number;
}

export interface Perfume {
  id: string;
  code: string;
  brand: Exclude<PerfumeBrand, 'Todas'>;
  name: string;
  subtitle: string;
  family: Exclude<PerfumeFamily, 'Todos'>;
  concentration: string;
  intensity: string;
  longevity: string;
  description: string;
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  sizes: PerfumeSizeOption[];
  image?: string;
  bottleStyle?: BottleVisualStyle;
}

export interface CartItem {
  perfumeId: string;
  name: string;
  volume: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

export type PaymentMethod = 'contra_entrega' | 'transferencia' | 'whatsapp';

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export type DateFilterRange = 'todos' | 'hoy' | 'semana' | 'mes';

export interface OrderItem {
  perfumeId: string;
  name: string;
  volume: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

export interface OrderPayload extends OrderFormValues {
  orderCode: string;
  userId?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
}

export interface OrderRecord extends OrderPayload {
  id: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface InquiryFormValues {
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
}

export interface InquiryRecord extends InquiryFormValues {
  id: string;
  status: 'nuevo' | 'respondido';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  shippingAddress: string;
  city: string;
  preferredFamily: PreferredScentFamily;
}

export interface StoreConfig {
  freeShippingThreshold: number;
  standardShippingCost: number;
  deliveryNotice: string;
  updatedAtMs?: number;
}

export interface AdminDatabaseRecord {
  uid: string;
  email: string;
  role: 'owner';
  exclusiveAccess: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

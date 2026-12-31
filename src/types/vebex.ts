export type ServiceId =
  | 'website-builder'
  | 'qr-generator'
  | 'online-payment'
  | 'google-maps'
  | 'electronic-card'
  | 'whatsapp-order'
  | 'seo-domain';

export interface ServiceDefinition {
  id: ServiceId;
  index: string;
  title: string;
  shortDesc: string;
  priceLabel: string;
  numericPrice: number | null;
  highlight?: boolean;
  whatsappOnly?: boolean;
}

export interface FontOption {
  name: string;
  family: string;
  category: string;
}

export interface DomainOption {
  ext: string;
  annualPrice: number;
  label: string;
}

export type QrShapeId =
  | 'square'
  | 'mosaic-tilt'
  | 'dots-small'
  | 'dots-large'
  | 'h-bars-dots'
  | 'v-bars-dots'
  | 'rounded-liquid'
  | 'chamfer-diag'
  | 'chamfer-alt'
  | 'soft-wave'
  | 'heavy-liquid'
  | 'mixed-round-square'
  | 'mixed-round-dot'
  | 'bevel-ribbon'
  | 'bevel-dot'
  | 'heavy-bevel-vbar'
  | 'heavy-round-square'
  | 'pixel-step'
  | 'step-round'
  | 'organic-fluid'
  | 'diamond-small'
  | 'diamond-large';

export interface QrShapeDefinition {
  id: QrShapeId;
  label: string;
}

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string; // Combined first + last name
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId?: string;
  serviceId: ServiceId;
  serviceTitle: string;
  summary: string;
  amount: number | null;
  amountLabel: string;
  actionType: 'payment' | 'whatsapp';
  status: 'Ödəniş gözlənilir' | 'Ödəniş təsdiqləndi' | 'WhatsApp-a göndərildi';
  createdAt: string;
  whatsappUrl: string;
  paymentUrl?: string;
  licenseKey?: string;
  details: Record<string, string>;
}

export interface ContactInfo {
  fullName: string;
  phone: string;
  email: string;
  whatsapp?: string;
}

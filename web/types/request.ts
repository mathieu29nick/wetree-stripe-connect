import type { Product } from './product';

export type RequestStatus =
  | 'pending'
  | 'payment_authorized'
  | 'paid'
  | 'completed'
  | 'payment_failed'
  | 'refunded'
  | 'cancelled';

export interface PurchaseRequest {
  id: string;

  quantity: number;

  requestedDate: string;
  requestedTime: string;

  message: string | null;

  baseAmountCents: number;
  buyerFeeCents: number;
  sellerFeeCents: number;
  buyerTotalCents: number;
  sellerNetCents: number;
  applicationFeeCents: number;

  status: RequestStatus;

  productId: string;
  product: Product;

  createdAt: string;
  updatedAt: string;
}
export interface Seller {
  id: string;
  name: string;
  email: string;
  stripeAccountId: string | null;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  unitPriceCents: number;
  location: string;
  harvestDay: string;
  dayPeriod: string;
  estimatedQuantity: number | null;
  productType: string | null;
  status: 'draft' | 'published';
  sellerId: string;
  seller: Seller;
  createdAt: string;
  updatedAt: string;
}
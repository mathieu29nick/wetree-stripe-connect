import type { Product } from '@/types/product';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(
    `${API_URL}/products`,
    {
      cache: 'no-store',
    },
  );

  if (!response.ok) {
    throw new Error(
      'Impossible de récupérer les produits',
    );
  }

  return response.json();
}

export async function getProduct(
  id: string,
): Promise<Product | null> {
  const response = await fetch(
    `${API_URL}/products/${id}`,
    {
      cache: 'no-store',
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      'Impossible de récupérer le produit',
    );
  }

  return response.json();
}
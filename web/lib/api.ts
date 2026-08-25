import type { Product } from '@/types/product';
import { PurchaseRequest } from '@/types/request';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001';

export interface GetProductResult {
  product: Product | null;
  error: string | null;
}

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
): Promise<GetProductResult> {
  try {
    const response = await fetch(
      `${API_URL}/products/${id}`,
      {
        cache: 'no-store',
      },
    );

    if (response.status === 404) {
      return {
        product: null,
        error: 'Produit introuvable',
      };
    }

    if (!response.ok) {
      return {
        product: null,
        error:
          'Impossible de récupérer le produit',
      };
    }

    const product: Product =
      await response.json();

    return {
      product,
      error: null,
    };
  } catch {
    return {
      product: null,
      error:
        'Impossible de contacter le serveur',
    };
  }
}

export interface CreateRequestPayload {
  productId: string;
  quantity: number;
  requestedDate: string;
  requestedTime: string;
  message?: string;
}

export interface CreateRequestResponse {
  request: {
    id: string;
    status: string;
  };

  clientSecret: string;
}
export interface CreateRequestResult {
  data: CreateRequestResponse | null;
  error: string | null;
}

export async function createRequest(
  payload: CreateRequestPayload,
): Promise<CreateRequestResult> {
  try {
    const response = await fetch(
      `${API_URL}/requests`,
      {
        method: 'POST',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify(payload),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      const backendMessage =
        Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;

      return {
        data: null,
        error:
          backendMessage ||
          'Impossible de créer la demande.',
      };
    }

    return {
      data: data as CreateRequestResponse,
      error: null,
    };
  } catch {
    return {
      data: null,
      error:
        'Impossible de contacter le serveur.',
    };
  }
}

export interface GetRequestsResult {
  requests: PurchaseRequest[];
  error: string | null;
}

export async function getRequests(): Promise<GetRequestsResult> {
  try {
    const response = await fetch(
      `${API_URL}/requests`,
      {
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      return {
        requests: [],
        error:
          'Impossible de récupérer les demandes.',
      };
    }

    const requests: PurchaseRequest[] =
      await response.json();

    return {
      requests,
      error: null,
    };
  } catch {
    return {
      requests: [],
      error:
        'Impossible de contacter le serveur.',
    };
  }
}
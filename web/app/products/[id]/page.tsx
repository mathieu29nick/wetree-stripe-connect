'use client';

import {
  useEffect,
  useState,
} from 'react';

import { useParams } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import ProductDetail from '@/components/product/ProductDetail';
import { getProduct } from '@/lib/api';
import type { Product } from '@/types/product';

export default function ProductPage() {
  const params = useParams<{
    id: string;
  }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await getProduct(params.id);

        if (result.error) {
          setError(result.error);
          setProduct(null);

          return;
        }

        if (!result.product) {
          setError(
            'Produit introuvable',
          );

          setProduct(null);

          return;
        }

        setProduct(result.product);
      } catch {
        setError(
          'Une erreur inattendue est survenue',
        );

        setProduct(null);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadProduct();
    }
  }, [params.id]);

  return (
    <>
      <Sidebar />
      {loading && (
        <ProductLoading />
      )}
      {!loading && error && (
        <ProductError
          message={error}
          onRetry={() => {
            window.location.reload();
          }}
        />
      )}
      {!loading &&
        !error &&
        product && (
          <ProductDetail
            product={product}
          />
        )}
    </>
  );
}

function ProductLoading() {
  return (
    <main
      style={{
        marginLeft:
          'var(--sidebar-width)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          textAlign: 'center',
        }}
      >
        <p>
          Chargement du produit...
        </p>
      </div>
    </main>
  );
}

interface ProductErrorProps {
  message: string;
  onRetry: () => void;
}

function ProductError({
  message,
  onRetry,
}: ProductErrorProps) {
  return (
    <main
      style={{
        marginLeft:
          'var(--sidebar-width)',

        minHeight: '100vh',

        display: 'flex',
        flexDirection: 'column',

        alignItems: 'center',
        justifyContent: 'center',

        gap: '12px',

        textAlign: 'center',
      }}
    >
      <h2>
        Impossible de charger le produit
      </h2>

      <button
        type="button"
        onClick={onRetry}
        style={{
          padding: '10px 18px',

          border: 'none',
          borderRadius: '10px',

          background:
            'var(--green)',

          color: 'white',
        }}
      >
        Réessayer
      </button>
    </main>
  );
}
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

import styles from './page.module.css';

export default function ProductPage() {
  const params = useParams<{
    id: string;
  }>();

  const [product, setProduct] =
    useState<Product | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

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
    <main className={styles.statePage}>
      <div className={styles.stateContent}>
        <div
          className={styles.loader}
          aria-hidden="true"
        />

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
    <main className={styles.statePage}>
      <div className={styles.stateContent}>
        <h2>
          Impossible de charger le produit
        </h2>

        <p>{message}</p>

        <button
          type="button"
          onClick={onRetry}
          className={styles.retryButton}
        >
          Réessayer
        </button>
      </div>
    </main>
  );
}
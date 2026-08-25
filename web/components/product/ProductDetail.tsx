'use client';

import {
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  Package,
  Share2,
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import type { Product } from '@/types/product';

import styles from './ProductDetail.module.css';

interface ProductDetailProps {
  product: Product;
}

function formatPrice(
  cents: number,
): string {
  return new Intl.NumberFormat(
    'fr-FR',
    {
      style: 'currency',
      currency: 'EUR',
    },
  ).format(cents / 100);
}

export default function ProductDetail({
  product,
}: ProductDetailProps) {
  const router = useRouter();

  const handleRequest = () => {
    router.push(
      `/requests/new?productId=${product.id}`,
    );
  };

  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <div>
          <span className={styles.category}>
            {product.productType ??
              'Produit local'}
          </span>

          <h1>{product.title}</h1>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.iconButton}
            aria-label="Partager"
          >
            <Share2 size={20} />
          </button>

          <button
            className={styles.iconButton}
            aria-label="Ajouter aux favoris"
          >
            <Heart size={20} />
          </button>
        </div>
      </section>

      <div className={styles.content}>
        <section
          className={styles.productVisual}
        >
          <div className={styles.imagePlaceholder}>
            <span>🌿</span>
          </div>

          <div className={styles.priceBlock}>
            <strong>
              {formatPrice(
                product.unitPriceCents,
              )}
            </strong>

            <span>par unité</span>
          </div>
        </section>

        <section className={styles.information}>
          <div className={styles.seller}>
            <div
              className={styles.avatar}
            >
              {product.seller.name
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <span>Proposé par</span>

              <strong>
                {product.seller.name}
              </strong>
            </div>
          </div>

          <p className={styles.description}>
            {product.description}
          </p>

          <div className={styles.details}>
            <div className={styles.detail}>
              <MapPin size={20} />

              <div>
                <span>Lieu</span>
                <strong>
                  {product.location}
                </strong>
              </div>
            </div>

            <div className={styles.detail}>
              <CalendarDays size={20} />

              <div>
                <span>Jour</span>
                <strong>
                  {product.harvestDay}
                </strong>
              </div>
            </div>

            <div className={styles.detail}>
              <Clock size={20} />

              <div>
                <span>Créneau</span>
                <strong>
                  {product.dayPeriod}
                </strong>
              </div>
            </div>

            {product.estimatedQuantity && (
              <div className={styles.detail}>
                <Package size={20} />

                <div>
                  <span>
                    Quantité disponible
                  </span>

                  <strong>
                    {
                      product.estimatedQuantity
                    }
                  </strong>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleRequest}
            className={
              styles.requestButton
            }
          >
            Faire une demande
          </button>
        </section>
      </div>
    </main>
  );
}
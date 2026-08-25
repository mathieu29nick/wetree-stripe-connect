import Link from 'next/link';

import {
  Heart,
  MapPin,
} from 'lucide-react';

import type { Product } from '@/types/product';

import styles from './ProductCard.module.css';

interface ProductCardProps {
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

export default function ProductCard({
  product,
}: ProductCardProps) {
  return (
    <article className={styles.card}>
      <Link
        href={`/products/${product.id}`}
        className={styles.link}
      >
        <div className={styles.image}>
          <span className={styles.emoji}>
            🍎
          </span>

          <span className={styles.badge}>
            {product.productType ??
              'Produit local'}
          </span>

          <button
            type="button"
            className={styles.favorite}
            aria-label="Ajouter aux favoris"
          >
            <Heart size={19} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.header}>
            <h2>{product.title}</h2>

            <strong className={styles.price}>
              {formatPrice(
                product.unitPriceCents,
              )}
            </strong>
          </div>

          <div className={styles.location}>
            <MapPin size={16} />

            <span>
              {product.location}
            </span>
          </div>

          <p className={styles.description}>
            {product.description}
          </p>

          <div className={styles.footer}>
            <div className={styles.avatar}>
              {product.seller.name
                .charAt(0)
                .toUpperCase()}
            </div>

            <span>
              {product.seller.name}
            </span>

            <span className={styles.quantity}>
              {product.estimatedQuantity
                ? `${product.estimatedQuantity} disponibles`
                : 'Disponible'}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
'use client';

import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Heart,
  MapPin,
  Scale,
  Sprout,
  Tag,
  UserRound,
  Star,
  TreeDeciduous,
  WeightTilde,
  HandHelping,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import productImage from '@/public/pear.png';
import type { Product } from '@/types/product';
import styles from './ProductDetail.module.css';

interface ProductDetailProps {
  product: Product;
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

function getProductTypeLabel(productType?: string | null): string {
  if (!productType) return 'Produit local';
  return productType;
}

function getEstimatedQuantityLabel(value?: number | null): string {
  if (value == null) return '-';
  return String(value);
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const router = useRouter();
  const handleRequest = () => {
    router.push(`/requests/new?productId=${product.id}`);
  };
  const isPublished = product?.status === 'published';

  return (
    <main className={styles.page}>
      <div className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
            aria-label="Retour"
          >
            <ArrowLeft size={18} />
          </button>

          <h1 className={styles.pageTitle}>Détail du produit</h1>
        </div>

        <button
          type="button"
          className={styles.favoriteButton}
          aria-label="Ajouter aux favoris"
        >
          <Heart size={18} />
          <span>Ajouter aux favoris</span>
        </button>
      </div>

      <div className={styles.grid}>
        {/* LEFT PANEL */}
        <section className={styles.leftCard}>
          <div className={styles.imageSection}>
            <button
              type="button"
              className={styles.imageBackButton}
              onClick={() => router.back()}
              aria-label="Retour"
            >
              <ArrowLeft size={16} />
            </button>

            <span
              className={`${styles.statusBadge} ${
                isPublished
                  ? styles.statusPublished
                  : styles.statusUnavailable
              }`}
            >
              {isPublished ? 'Disponible' : 'Indisponible'}
            </span>

            <div>
              <div className={styles.visualInner}>
                <Image
                  src={productImage}
                  alt={product.title}
                  className={styles.productImage}
                  priority
                />
              </div>
            </div>
          </div>

          <div className={styles.contentSection}>
            <h2 className={styles.productTitle}>{product.title}</h2>

            <div className={styles.metaList}>
              <div className={styles.metaItem}>
                <MapPin size={16} />
                <span>{product.location}</span>
              </div>

              <div className={styles.metaItem}>
                <Tag size={16} />
                <span>{formatPrice(product.unitPriceCents)} / unité</span>
              </div>

              <div className={styles.metaItem}>
                <CalendarDays size={16} />
                <span>{product.harvestDay}</span>
              </div>

              <div className={styles.metaItem}>
                <Clock3 size={16} />
                <span>{product.dayPeriod}</span>
              </div>
            </div>

            <div className={styles.ownerBlock}>
              <div className={styles.ownerAvatar}>
                <UserRound size={24} />
              </div>

              <div className={styles.ownerInfo}>
                <h3>{product.seller.name}</h3>
                <p>Propriétaire</p>

                <div className={styles.rating}>
                  <Star size={14} fill="currentColor" />
                  <span>4,8 (27 avis)</span>
                </div>
              </div>
            </div>

            <p className={styles.description}>{product.description}</p>

            <button
              type="button"
              className={styles.buyButton}
              onClick={handleRequest}
            >
              <HandHelping size={20} />
              Acheter
            </button>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className={styles.rightCard}>
          <h3 className={styles.infoTitle}>Informations sur le produit</h3>

          <div className={styles.infoTable}>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <MapPin size={15} />
                <span>Localisation</span>
              </div>
              <div className={styles.infoValue}>{product.location}</div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Tag size={15} />
                <span>Prix</span>
              </div>
              <div className={styles.infoValue}>
                {formatPrice(product.unitPriceCents)} / unité
              </div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <CalendarDays size={15} />
                <span>Jour de récolte</span>
              </div>
              <div className={styles.infoValue}>{product.harvestDay}</div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Clock3 size={15} />
                <span>Période de la journée</span>
              </div>
              <div className={styles.infoValue}>{product.dayPeriod}</div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <WeightTilde size={15} />
                <span>Quantité estimée</span>
              </div>
              <div className={styles.infoValue}>
                {getEstimatedQuantityLabel(product.estimatedQuantity)}
              </div>
            </div>

            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <TreeDeciduous size={15} />
                <span>Type de produit</span>
              </div>
              <div className={styles.infoValue}>
                {getProductTypeLabel(product.productType)}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
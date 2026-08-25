import Link from 'next/link';

import {
  CalendarDays,
  Clock3,
  MapPin,
  MessageSquareText,
  Package,
  UserRound,
} from 'lucide-react';

import type {
  PurchaseRequest,
  RequestStatus,
} from '@/types/request';

import styles from './RequestCard.module.css';

interface RequestCardProps {
  request: PurchaseRequest;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat(
    'fr-FR',
    {
      style: 'currency',
      currency: 'EUR',
    },
  ).format(cents / 100);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat(
    'fr-FR',
    {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    },
  ).format(
    new Date(`${date}T00:00:00`),
  );
}

function getStatusLabel(
  status: RequestStatus,
) {
  switch (status) {
    case 'pending':
      return 'En attente';

    case 'payment_authorized':
      return 'Paiement autorisé';

    case 'paid':
      return 'Payée';

    case 'completed':
      return 'Terminée';

    case 'payment_failed':
      return 'Paiement échoué';

    case 'refunded':
      return 'Remboursée';

    case 'cancelled':
      return 'Annulée';

    default:
      return status;
  }
}

function getStatusClass(
  status: RequestStatus,
) {
  switch (status) {
    case 'pending':
      return styles.pending;

    case 'payment_authorized':
      return styles.authorized;

    case 'paid':
      return styles.paid;

    case 'completed':
      return styles.completed;

    case 'payment_failed':
      return styles.failed;

    case 'refunded':
      return styles.refunded;

    case 'cancelled':
      return styles.cancelled;

    default:
      return '';
  }
}

export default function RequestCard({
  request,
}: RequestCardProps) {
  const { product } = request;

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div className={styles.product}>
          <div className={styles.productIcon}>
            <Package size={21} />
          </div>

          <div>
            <span className={styles.requestLabel}>
              Demande
            </span>

            <h2>{product.title}</h2>
          </div>
        </div>

        <span
          className={`${styles.status} ${getStatusClass(
            request.status,
          )}`}
        >
          {getStatusLabel(
            request.status,
          )}
        </span>
      </div>

      <div className={styles.seller}>
        <div className={styles.avatar}>
          <UserRound size={20} />
        </div>

        <div>
          <span>
            Proposé par
          </span>

          <strong>
            {product.seller.name}
          </strong>
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.detail}>
          <CalendarDays size={17} />

          <div>
            <span>Date</span>

            <strong>
              {formatDate(
                request.requestedDate,
              )}
            </strong>
          </div>
        </div>

        <div className={styles.detail}>
          <Clock3 size={17} />

          <div>
            <span>Horaire</span>

            <strong>
              {request.requestedTime}
            </strong>
          </div>
        </div>

        <div className={styles.detail}>
          <Package size={17} />

          <div>
            <span>Quantité</span>

            <strong>
              {request.quantity}{' '}
              produit
              {request.quantity > 1
                ? 's'
                : ''}
            </strong>
          </div>
        </div>

        <div className={styles.detail}>
          <MapPin size={17} />

          <div>
            <span>Lieu</span>

            <strong>
              {product.location}
            </strong>
          </div>
        </div>
      </div>

      {request.message && (
        <div className={styles.message}>
          <MessageSquareText
            size={16}
          />

          <p>
            {request.message}
          </p>
        </div>
      )}

      <div className={styles.footer}>
        <div>
          <span className={styles.totalLabel}>
            Total
          </span>

          <strong className={styles.total}>
            {formatPrice(
              request.buyerTotalCents,
            )}
          </strong>
        </div>

        <Link
          href={`/products/${product.id}`}
          className={styles.productLink}
        >
          Voir le produit
        </Link>
      </div>
    </article>
  );
}
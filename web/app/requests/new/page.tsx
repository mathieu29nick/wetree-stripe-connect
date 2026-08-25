import RequestForm from '@/components/request/RequestForm';

import styles from './page.module.css';

interface RequestPageProps {
  searchParams: Promise<{
    productId?: string;
  }>;
}

export default async function RequestPage({
  searchParams,
}: RequestPageProps) {
  const { productId } = await searchParams;

  return (
    <div className={styles.page}>
      <div className={styles.stepHeader}>
        <span className={styles.stepNumber}>
          2. CHOISIR
        </span>
        <p>
          Sélectionnez jour, l&apos;heure
          et quantité.
        </p>
      </div>

      <RequestForm
        productId={productId ?? ''}
      />
    </div>
  );
}
'use client';

interface ProductErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ProductError({
  error,
  reset,
}: ProductErrorProps) {
  return (
    <div
      style={{
        padding: '40px',
      }}
    >
      <h2>
        Impossible de charger le produit
      </h2>

      <p>
        {error.message}
      </p>

      <button
        type="button"
        onClick={reset}
      >
        Réessayer
      </button>
    </div>
  );
}
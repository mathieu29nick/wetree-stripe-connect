'use client';

import Sidebar from "@/components/layout/Sidebar";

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
    <>
      <Sidebar />
      <div
        style={{
          marginLeft: 'var(--sidebar-width)',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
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
    </>
  );
}
import {
  Search,
  SlidersHorizontal,
} from 'lucide-react';

import Sidebar from '@/components/layout/Sidebar';
import ProductCard from '@/components/product/ProductCard';

import { getProducts } from '@/lib/api';

import styles from './page.module.css';

export default async function HomePage() {
  const products =
    await getProducts();

  return (
    <>
      <Sidebar />

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <span className={styles.subtitle}>
              Produits locaux
            </span>

            <h1>
              Découvrez les produits
              près de chez vous
            </h1>

            <p>
              Achetez directement auprès
              des producteurs et particuliers
              de votre région.
            </p>
          </div>
        </header>

        <section className={styles.searchSection}>
          <div className={styles.search}>
            <Search size={20} />

            <input
              type="text"
              placeholder="Rechercher un produit..."
            />
          </div>

          <button
            className={styles.filterButton}
          >
            <SlidersHorizontal size={18} />

            Filtres
          </button>
        </section>

        <div className={styles.sectionHeader}>
          <h2>
            Produits disponibles
          </h2>

          <span>
            {products.length}{' '}
            {products.length > 1
              ? 'produits'
              : 'produit'}
          </span>
        </div>

        {products.length === 0 ? (
          <section
            className={styles.empty}
          >
            <span>🌱</span>

            <h2>
              Aucun produit disponible
            </h2>

            <p>
              Revenez bientôt pour découvrir
              de nouveaux produits.
            </p>
          </section>
        ) : (
          <section
            className={styles.grid}
          >
            {products.map(
              (product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ),
            )}
          </section>
        )}
      </main>
    </>
  );
}
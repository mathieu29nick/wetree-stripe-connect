import Link from 'next/link';

import {
  Heart,
  Home,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react';
import Image from 'next/image';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Image
          src="/logo.png"
          alt="WeTree"
          width={120}
          height={40}
          className={styles.logoImage}
          priority
        />
      </div>

      <nav className={styles.navigation}>
        <Link
          href="/"
          className={styles.link}
        >
          <Home size={20} />
          <span>Accueil</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <Search size={20} />
          <span>Mes Produits</span>
        </Link>

        <Link
          href="/requests"
          className={styles.link}
        >
          <ShoppingBag size={20} />
          <span>Demandes</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <MessageCircle size={20} />
          <span>Messages</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <User size={20} />
          <span>Profil</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <Heart size={20} />
          <span>Favoris</span>
        </Link>
      </nav>

      {/* PROMO CARD DESKTOP */}
      <div className={styles.promoCard}>
        <Link
          href="/"
          className={styles.promoLink}
        >
          <div className={styles.promoImageWrapper}>
            <Image
              src="/proposal.png"
              alt="Proposer un produit"
              width={190}
              height={190}
              className={styles.promoImage}
            />
          </div>
        </Link>
      </div>
    </aside>
  );
}
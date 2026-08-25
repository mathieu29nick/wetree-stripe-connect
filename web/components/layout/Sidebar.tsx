import Link from 'next/link';

import {
  Heart,
  Home,
  Leaf,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react';

import styles from './Sidebar.module.css';

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Leaf size={28} />

        <span>WeTree</span>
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
          <span>Rechercher</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <Heart size={20} />
          <span>Favoris</span>
        </Link>

        <Link
          href="/requests"
          className={styles.link}
        >
          <ShoppingBag size={20} />
          <span>Mes demandes</span>
        </Link>

        <Link
          href="/"
          className={styles.link}
        >
          <MessageCircle size={20} />
          <span>Messages</span>
        </Link>
      </nav>

      <Link
        href="/"
        className={styles.profile}
      >
        <User size={20} />
        <span>Mon profil</span>
      </Link>
    </aside>
  );
}
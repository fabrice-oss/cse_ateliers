import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from '../enquete/entree.module.css';

type Props = {
  title: string;
  description: string;
  children: ReactNode;
  action: ReactNode;
  external?: string;
};

export default function Parcours({ title, description, children, action, external }: Props) {
  return (
    <main className={styles.page}>
      <Link className={styles.back} href="/ateliers/accident-travail">
        <span aria-hidden="true">←</span> Atelier 08 · Accident de travail
      </Link>
      <h1>{title}</h1>
      <p>{description}</p>
      <section className={styles.card} aria-label={title}>
        {children}
        <div className={styles.actions}>
          {external && (
            <a className={styles.external} href={external} target="_blank" rel="noreferrer">
              Ouvrir dans un nouvel onglet <span aria-hidden="true">↗</span>
            </a>
          )}
          <div className={styles.primary}>{action}</div>
        </div>
      </section>
    </main>
  );
}

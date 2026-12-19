import Link from 'next/link';
import s from './catalogue.module.css';
export default function Mast({ back = false }: { back?: boolean }) {
  return (
    <header className={s.mast}>
      {back && <Link href="/">← Accueil</Link>}
      <div>
        <strong>Ateliers formations CSE</strong> <span>par Fabrice Avrila</span>
      </div>
      {!back && (
        <Link className={s.account} href="/formateur">
          Mon compte
        </Link>
      )}
    </header>
  );
}

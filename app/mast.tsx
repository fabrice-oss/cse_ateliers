import Link from 'next/link';
export default function Mast() {
  return (
    <header className="tatwinBar">
      <Link
        href="/"
        aria-label="Ateliers formations CSE par Fabrice Avrila — Accueil"
      >
        <strong>Ateliers formations CSE</strong> <em>par Fabrice Avrila</em>
      </Link>
      <div>
        <span id="mastLogout" />
        <a href="/formateur">Administrateurs</a>
      </div>
    </header>
  );
}

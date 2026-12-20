export default function Home() {
  return (
    <main className="clair" id="top">
      <a href="/ressources" className="panneau">
        <h1>Espace participants</h1>
        <p>Vos documents et votre calendrier CSE.</p>
        <span>Accéder aux ressources</span>
        <div className="objet dossier" aria-hidden>
          <i />
          <i />
          <i />
          <b />
        </div>
      </a>
      <a href="/ateliers" className="panneau">
        <h1>Espace ateliers</h1>
        <p>Des exercices pour pratiquer en équipe.</p>
        <span>Découvrir les ateliers</span>
        <div className="objet cartes" aria-hidden>
          <i />
          <i />
          <i>
            <svg
              viewBox="0 0 100 100"
              fill="none"
              stroke="white"
              strokeWidth="5"
            >
              {[0, 1, 2, 3].map((k) => (
                <rect
                  key={k}
                  x={17 + (k % 2) * 38}
                  y={17 + Math.floor(k / 2) * 38}
                  width="27"
                  height="27"
                  rx="7"
                />
              ))}
            </svg>
          </i>
        </div>
      </a>
    </main>
  );
}

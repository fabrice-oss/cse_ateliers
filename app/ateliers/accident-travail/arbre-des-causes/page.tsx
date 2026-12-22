import Link from 'next/link';
import type { Metadata } from 'next';
import Parcours from '../parcours';

export const metadata: Metadata = { title: 'Arbre des causes — Comprendre la méthode' };
const url = 'https://view.genially.com/69b1d65ba2ed5d1823af8b1e';

export default function CauseMethod() {
  return (
    <Parcours
      title="Arbre des causes"
      description="Explorez le parcours interactif pour apprendre à relier les faits d’un accident."
      external={url}
      action={<Link href="/ateliers/enquete">Passer à l’enquête →</Link>}
    >
      <iframe
        src={url}
        title="Arbre des causes — comprendre la méthode"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </Parcours>
  );
}

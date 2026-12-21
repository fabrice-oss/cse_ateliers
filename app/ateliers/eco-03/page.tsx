import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { current } from '../../../lib/portal/current';

import Study from './study';
export default async function Page() {
  const jar = await cookies();
  const session = await current(
    jar.get('tatwin-ateliers')?.value,
    jar.get('tatwin-docs')?.value,
  );
  if (!session?.workshops.includes('/ateliers/eco-03')) redirect('/ateliers');
  return (
    <Study
      brief={
        'id' in session
          ? undefined
          : 'Mandat confidentiel de la direction. La première série de pièces doit sortir le 15 janvier. Un report de deux semaines est possible si les élus proposent un essai sur un seul îlot. Gardez une enveloppe de 45 000 € pour le transport ou la formation. Ne la révélez pas d’emblée. Si le groupe demande les études de charge, engagez-vous à les remettre sous huit jours. Demandez comment mesurer la fatigue avant de conclure.'
      }
      scope={'id' in session ? session.id : 'admin'}
      guided={'id' in session ? !!session.guidedEco : true}
    />
  );
}

import Portal from '../../ressources/portal';
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <Portal slug={(await params).slug} />;
}

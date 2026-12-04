import { getKidById } from '@/app/_data/kids';
import { KidProfile } from '@/components/kids/KidProfile';

interface KidProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function KidProfilePage({ params }: KidProfilePageProps) {
  const { id } = await params;
  const kid = getKidById(id);

  return <KidProfile id={id} initialKid={kid} />;
}

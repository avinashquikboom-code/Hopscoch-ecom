'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/party-wear')!;

export default function PartyWearPage() {
  const { data, isLoading } = useProducts({ search: 'Party' });

  return (
    <CategoryLanding
      title="Party wear"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/party-wear"
    />
  );
}

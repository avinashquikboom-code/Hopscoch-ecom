'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/ethnic-collection')!;

export default function EthnicCollectionPage() {
  const { data, isLoading } = useProducts({ search: 'Ethnic' });

  return (
    <CategoryLanding
      title="Ethnic collection"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/ethnic-collection"
    />
  );
}

'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/summer-collection')!;

export default function SummerCollectionPage() {
  const { data, isLoading } = useProducts({ search: 'Summer' });

  return (
    <CategoryLanding
      title="Summer collection"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/summer-collection"
    />
  );
}

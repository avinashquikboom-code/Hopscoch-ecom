'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/winter-collection')!;

export default function WinterCollectionPage() {
  const { data, isLoading } = useProducts({ search: 'Winter' });

  return (
    <CategoryLanding
      title="Winter collection"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/winter-collection"
    />
  );
}

'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/girls')!;

export default function GirlsPage() {
  const { data, isLoading } = useProducts({ category: 'Girls' });

  return (
    <CategoryLanding
      title="Girls"
      kicker="Shop girls"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/girls"
    />
  );
}

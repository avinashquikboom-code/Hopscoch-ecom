'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/accessories')!;

export default function AccessoriesPage() {
  const { data, isLoading } = useProducts({ category: 'Accessories' });

  return (
    <CategoryLanding
      title="Accessories"
      kicker="Finishing touches"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/accessories"
    />
  );
}

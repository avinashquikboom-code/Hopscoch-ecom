'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/baby')!;

export default function BabyPage() {
  const { data, isLoading } = useProducts({ category: 'Baby' });

  return (
    <CategoryLanding
      title="Baby"
      kicker="Shop baby"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/baby"
    />
  );
}

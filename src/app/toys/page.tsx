'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/toys')!;

export default function ToysPage() {
  const { data, isLoading } = useProducts({ category: 'Toys' });

  return (
    <CategoryLanding
      title="Toys"
      kicker="Play time"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/toys"
    />
  );
}

'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/watches')!;

export default function WatchesPage() {
  const { data, isLoading } = useProducts({ category: 'Watches' });

  return (
    <CategoryLanding
      title="Watches"
      kicker="Tick tock"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/watches"
    />
  );
}

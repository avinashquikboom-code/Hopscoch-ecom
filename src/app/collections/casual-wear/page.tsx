'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/casual-wear')!;

export default function CasualWearPage() {
  const { data, isLoading } = useProducts({ search: 'Casual' });

  return (
    <CategoryLanding
      title="Casual wear"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/casual-wear"
    />
  );
}

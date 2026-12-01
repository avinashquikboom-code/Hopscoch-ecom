'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/footwear')!;

export default function FootwearPage() {
  const { data, isLoading } = useProducts({ category: 'Footwear' });

  return (
    <CategoryLanding
      title="Footwear"
      kicker="Little feet"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/footwear"
    />
  );
}

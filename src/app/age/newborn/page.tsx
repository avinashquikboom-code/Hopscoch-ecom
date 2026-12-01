'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { AGE_GROUPS } from '@/constants/kids';

const SECTION = AGE_GROUPS.find((s) => s.href === '/age/newborn')!;

export default function AgeNewbornPage() {
  const { data, isLoading } = useProducts({ search: 'Infant' });

  return (
    <CategoryLanding
      title="Newborn (0–3 months)"
      kicker="Shop by age"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={AGE_GROUPS}
      currentHref="/age/newborn"
    />
  );
}

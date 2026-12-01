'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { AGE_GROUPS } from '@/constants/kids';

const SECTION = AGE_GROUPS.find((s) => s.href === '/age/0-2-years')!;

export default function Age02YearsPage() {
  const { data, isLoading } = useProducts({ search: 'Infant' });

  return (
    <CategoryLanding
      title="0–2 years"
      kicker="Shop by age"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={AGE_GROUPS}
      currentHref="/age/0-2-years"
    />
  );
}

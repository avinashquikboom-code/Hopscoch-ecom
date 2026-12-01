'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { AGE_GROUPS } from '@/constants/kids';

const SECTION = AGE_GROUPS.find((s) => s.href === '/age/8-12-years')!;

export default function Age812YearsPage() {
  const { data, isLoading } = useProducts({ category: 'Kids' });

  return (
    <CategoryLanding
      title="8–12 years"
      kicker="Shop by age"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={AGE_GROUPS}
      currentHref="/age/8-12-years"
    />
  );
}

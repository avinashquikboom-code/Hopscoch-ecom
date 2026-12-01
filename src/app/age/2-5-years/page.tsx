'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { AGE_GROUPS } from '@/constants/kids';

const SECTION = AGE_GROUPS.find((s) => s.href === '/age/2-5-years')!;

export default function Age25YearsPage() {
  const { data, isLoading } = useProducts({ category: 'Kids' });

  return (
    <CategoryLanding
      title="2–5 years"
      kicker="Shop by age"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={AGE_GROUPS}
      currentHref="/age/2-5-years"
    />
  );
}

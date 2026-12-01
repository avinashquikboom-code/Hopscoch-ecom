'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { DEPARTMENTS } from '@/constants/kids';

const SECTION = DEPARTMENTS.find((s) => s.href === '/boys')!;

export default function BoysPage() {
  const { data, isLoading } = useProducts({ category: 'Boys' });

  return (
    <CategoryLanding
      title="Boys"
      kicker="Shop boys"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={DEPARTMENTS}
      currentHref="/boys"
    />
  );
}

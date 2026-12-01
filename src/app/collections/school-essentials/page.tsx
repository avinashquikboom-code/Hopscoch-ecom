'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { COLLECTIONS } from '@/constants/kids';

const SECTION = COLLECTIONS.find((s) => s.href === '/collections/school-essentials')!;

export default function SchoolEssentialsPage() {
  const { data, isLoading } = useProducts({ search: 'School' });

  return (
    <CategoryLanding
      title="School essentials"
      kicker="Collection"
      blurb={SECTION.blurb}
      emoji={SECTION.emoji}
      swatch={SECTION.swatch}
      products={data?.data || []}
      isLoading={isLoading}
      related={COLLECTIONS}
      currentHref="/collections/school-essentials"
    />
  );
}

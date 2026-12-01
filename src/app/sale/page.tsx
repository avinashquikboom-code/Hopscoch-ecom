'use client';

import { useProducts } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { SHOP_SECTIONS } from '@/constants/kids';

export default function SalePage() {
  const { data, isLoading } = useProducts();
  const dealProducts = (data?.data || [])
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .sort((a, b) => (b.originalPrice! - b.price) / b.originalPrice! - (a.originalPrice! - a.price) / a.originalPrice!);

  return (
    <CategoryLanding
      title="Sale"
      kicker="Big savings"
      blurb="Everything on offer right now, sorted by the best deals first."
      emoji="🏷️"
      swatch="sunshine"
      products={dealProducts}
      isLoading={isLoading}
      related={SHOP_SECTIONS}
      emptyMessage="No deals right now. Check back soon!"
    />
  );
}

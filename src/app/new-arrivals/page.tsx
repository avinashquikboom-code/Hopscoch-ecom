'use client';

import { useProducts, useNewArrivals } from '@/hooks/use-products';
import { CategoryLanding } from '@/components/common/CategoryLanding';
import { SHOP_SECTIONS } from '@/constants/kids';

export default function NewArrivalsPage() {
  const { data: dedicatedNewArrivals, isLoading: loadingNew } = useNewArrivals();
  const { data: productsData, isLoading: loadingAll } = useProducts(undefined, 1, 500);
  const allProducts = productsData?.data || [];

  const rawList = dedicatedNewArrivals && dedicatedNewArrivals.length > 0 ? dedicatedNewArrivals : allProducts;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const newArrivals = rawList.filter((p) => p.isNew || (p as any).isNewArrival).slice(0, 40);

  return (
    <CategoryLanding
      title="New arrivals"
      kicker="Fresh off the hanger"
      blurb="The latest styles, just dropped. Be the first to grab them!"
      emoji="✨"
      swatch="grape"
      products={newArrivals}
      isLoading={loadingNew && loadingAll}
      related={SHOP_SECTIONS}
    />
  );
}

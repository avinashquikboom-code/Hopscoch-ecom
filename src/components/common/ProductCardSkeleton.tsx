export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[1.75rem] p-2 flex flex-col animate-pulse">
      <div className="aspect-[4/5] rounded-[1.35rem] bg-gray-100 dark:bg-gray-900" />
      <div className="flex flex-col gap-2 px-2.5 pt-3 pb-2">
        <div className="h-3 w-16 bg-gray-100 dark:bg-gray-700 rounded-full" />
        <div className="h-4 w-full bg-gray-100 dark:bg-gray-700 rounded-full" />
        <div className="h-4 w-2/3 bg-gray-100 dark:bg-gray-700 rounded-full" />
        <div className="h-6 w-20 bg-gray-100 dark:bg-gray-700 rounded-full mt-2" />
      </div>
    </div>
  );
}

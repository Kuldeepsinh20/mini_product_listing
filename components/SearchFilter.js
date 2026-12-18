"use client";

import useProductStore from "@/store/productStore";

export default function SearchFilter({
  products,
  sortBy,
  onSortChange,
  showFavouritesOnly,
  onToggleFavourites,
  favouritesCount,
}) {
  const searchText = useProductStore((state) => state.searchText);
  const selectedCategory = useProductStore((state) => state.selectedCategory);
  const setSearchText = useProductStore((state) => state.setSearchText);
  const setSelectedCategory = useProductStore(
    (state) => state.setSelectedCategory
  );

  const categories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const hasActiveFilters =
    searchText.trim() !== "" ||
    selectedCategory !== "All Categories" ||
    sortBy !== "default" ||
    showFavouritesOnly;

  const handleResetFilters = () => {
    setSearchText("");
    setSelectedCategory("All Categories");
    onSortChange("default");
    if (showFavouritesOnly) {
      onToggleFavourites();
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <label htmlFor="product-search" className="sr-only">
            Search products by name
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.04 6.04a7.5 7.5 0 0 0 10.61 10.61Z"
            />
          </svg>
          <input
            id="product-search"
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search products by name..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
          <div className="lg:w-48">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            >
              <option value="All Categories">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:w-48">
            <label htmlFor="price-sort" className="sr-only">
              Sort products by price
            </label>
            <select
              id="price-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            >
              <option value="default">Default Sorting</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleFavourites}
            aria-pressed={showFavouritesOnly}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-all active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:outline-none ${
              showFavouritesOnly
                ? "border-slate-900 bg-slate-900 text-white shadow-xs hover:bg-slate-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`h-4 w-4 transition-transform ${
                showFavouritesOnly
                  ? "fill-red-400 text-red-400"
                  : "fill-none text-slate-500"
              }`}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
              />
            </svg>
            <span>Favourites</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                showFavouritesOnly
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {favouritesCount}
            </span>
          </button>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <span>Filters or sorting active</span>
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-medium text-slate-700 underline-offset-2 transition-colors hover:text-slate-900 hover:underline focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
          >
            Reset all
          </button>
        </div>
      )}
    </div>
  );
}

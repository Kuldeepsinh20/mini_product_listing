"use client";

import useFavouritesStore from "@/store/favouritesStore";
import useProductStore from "@/store/productStore";

const ROW_GRID_CLASS =
  "grid min-w-[780px] grid-cols-[minmax(11rem,2.2fr)_minmax(7.5rem,1.2fr)_minmax(5.5rem,1fr)_minmax(1.5rem,1fr)_13rem] items-center gap-x-6 px-5";

function ProductSkeletonRows() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      <span className="sr-only">Loading products...</span>
      <div className="overflow-x-auto">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={`${ROW_GRID_CLASS} animate-pulse py-4`}>
              <div className="h-4 w-4/5 rounded bg-slate-200/80" />
              <div className="h-5 w-24 rounded-full bg-slate-100" />
              <div className="ml-auto h-4 w-20 rounded bg-slate-100" />
              <div aria-hidden="true" />
              <div className="flex items-center justify-end gap-2">
                <div className="h-7 w-14 rounded-lg bg-slate-100" />
                <div className="h-7 w-16 rounded-lg bg-slate-100" />
                <div className="h-7 w-8 rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductList({
  products,
  loading,
  error,
  onRetry,
  sortBy,
  showFavouritesOnly,
  hasMounted,
  onEdit,
  onDelete,
  onAddProduct,
  onShowAllProducts,
  onClearFilters,
}) {
  const searchText = useProductStore((state) => state.searchText);
  const selectedCategory = useProductStore((state) => state.selectedCategory);
  const favouriteIds = useFavouritesStore((state) => state.favouriteIds);
  const toggleFavourite = useFavouritesStore((state) => state.toggleFavourite);

  const activeFavouriteSet = new Set(hasMounted ? favouriteIds : []);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(normalizedSearch);
    const matchesCategory =
      selectedCategory === "All Categories" ||
      product.category === selectedCategory;
    const matchesFavourite =
      !showFavouritesOnly || activeFavouriteSet.has(Number(product.id));

    return matchesSearch && matchesCategory && matchesFavourite;
  });

  const displayedProducts =
    sortBy === "price_asc"
      ? [...filteredProducts].sort((a, b) => Number(a.price) - Number(b.price))
      : sortBy === "price_desc"
        ? [...filteredProducts].sort(
            (a, b) => Number(b.price) - Number(a.price)
          )
        : filteredProducts;

  if (loading) {
    return <ProductSkeletonRows />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="animate-fade-in-up flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50/70 p-5 text-sm text-red-800 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-red-100 p-2 text-red-600">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-red-900">Unable to load products</p>
            <p className="mt-0.5 text-red-700">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 shadow-xs transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:outline-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182"
            />
          </svg>
          Retry
        </button>
      </div>
    );
  }

  if (displayedProducts.length === 0) {
    let title = "No matching products";
    let description = "Try adjusting your search query or category filter.";
    let actionLabel = "Clear filters";
    let onAction = onClearFilters;

    if (products.length === 0) {
      title = "No products yet";
      description =
        "Get started by adding your first product to the catalog.";
      actionLabel = "Add Product";
      onAction = onAddProduct;
    } else if (showFavouritesOnly && activeFavouriteSet.size === 0) {
      title = "No favourite products yet";
      description =
        "Click the heart icon on any product row to bookmark it here.";
      actionLabel = "Show all products";
      onAction = onShowAllProducts;
    } else if (showFavouritesOnly) {
      title = "No matching favourites";
      description =
        "None of your favourited products match the active search or category.";
    }

    return (
      <div className="animate-fade-in-up rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-xs">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          {showFavouritesOnly && activeFavouriteSet.size === 0 ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.04 6.04a7.5 7.5 0 0 0 10.61 10.61Z"
              />
            </svg>
          )}
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
          >
            {actionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing{" "}
          <span className="font-semibold text-slate-700 tabular-nums">
            {displayedProducts.length}
          </span>{" "}
          {displayedProducts.length === 1 ? "product" : "products"}
          {showFavouritesOnly ? " in Favourites" : ""}
        </span>
      </div>

      <div className="animate-fade-in-up overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <div role="table" aria-label="Products" className="text-left text-sm">
            <div
              role="rowgroup"
              className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              <div role="row" className={`${ROW_GRID_CLASS} py-3.5`}>
                <div role="columnheader" className="min-w-0 truncate">
                  Product Name
                </div>
                <div role="columnheader" className="min-w-0 truncate">
                  Category
                </div>
                <div role="columnheader" className="text-right whitespace-nowrap">
                  Price
                </div>
                <div aria-hidden="true" />
                <div
                  role="columnheader"
                  className="text-right whitespace-nowrap"
                >
                  Actions
                </div>
              </div>
            </div>

            <div role="rowgroup" className="divide-y divide-slate-100 bg-white">
              {displayedProducts.map((product) => {
                const isFav = activeFavouriteSet.has(Number(product.id));

                return (
                  <div
                    key={product.id}
                    role="row"
                    className={`${ROW_GRID_CLASS} py-3.5 transition-colors hover:bg-slate-50/80`}
                  >
                    <div
                      role="cell"
                      title={product.name}
                      className="min-w-0 truncate font-semibold text-slate-900"
                    >
                      {product.name}
                    </div>

                    <div role="cell" className="min-w-0">
                      <span className="inline-flex max-w-full items-center truncate rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {product.category}
                      </span>
                    </div>

                    <div
                      role="cell"
                      className="text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap"
                    >
                      {Number(product.price).toFixed(2)}
                    </div>

                    <div aria-hidden="true" />

                    <div
                      role="cell"
                      className="flex shrink-0 items-center justify-end gap-2 whitespace-nowrap"
                    >
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-3.5 w-3.5 text-slate-500"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z"
                          />
                        </svg>
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:outline-none"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-3.5 w-3.5 text-red-500"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                          />
                        </svg>
                        Delete
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleFavourite(product.id)}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Remove ${product.name} from favourites`
                            : `Add ${product.name} to favourites`
                        }
                        title={
                          isFav ? "Remove from favourites" : "Add to favourites"
                        }
                        className={`rounded-lg border p-1.5 transition-all hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none ${
                          isFav
                            ? "border-red-200 bg-red-50/70 text-red-500"
                            : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600"
                        }`}
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className={`h-4 w-4 transition-colors ${
                            isFav
                              ? "animate-heart-pop fill-red-500 text-red-500"
                              : "fill-none text-current"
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
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

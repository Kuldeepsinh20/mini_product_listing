"use client";

import useFavouritesStore from "@/store/favouritesStore";
import useProductStore from "@/store/productStore";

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
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
      >
        <span>{error}</span>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
        >
          Retry
        </button>
      </div>
    );
  }

  if (displayedProducts.length === 0) {
    let emptyMessage = "No products match your search or category filter.";
    if (products.length === 0) {
      emptyMessage =
        'No products available yet. Click "Add Product" to create one.';
    } else if (showFavouritesOnly && activeFavouriteSet.size === 0) {
      emptyMessage =
        "No favourite products yet. Click the heart icon on a product to add it to favourites.";
    } else if (showFavouritesOnly) {
      emptyMessage =
        "No favourite products match your current search or category filter.";
    }

    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                ID
              </th>
              <th scope="col" className="px-4 py-3">
                Product Name
              </th>
              <th scope="col" className="px-4 py-3">
                Category
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Price
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {displayedProducts.map((product) => {
              const isFav = activeFavouriteSet.has(Number(product.id));

              return (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    {product.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                    {product.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {product.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-gray-900">
                    {Number(product.price).toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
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
                        className="rounded-md border border-gray-200 bg-white p-1.5 text-gray-500 hover:bg-gray-50"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className={`h-4 w-4 ${
                            isFav
                              ? "fill-red-500 text-red-500"
                              : "fill-none text-gray-400"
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

                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

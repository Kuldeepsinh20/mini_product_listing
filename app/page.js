"use client";

import { useCallback, useEffect, useState } from "react";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import ProductForm from "@/components/ProductForm";
import ProductList from "@/components/ProductList";
import SearchFilter from "@/components/SearchFilter";
import useFavouritesStore from "@/store/favouritesStore";
import useProductStore from "@/store/productStore";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [sortBy, setSortBy] = useState("default");
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const favouriteIds = useFavouritesStore((state) => state.favouriteIds);
  const removeFavourite = useFavouritesStore((state) => state.removeFavourite);
  const pruneFavourites = useFavouritesStore((state) => state.pruneFavourites);

  const setSearchText = useProductStore((state) => state.setSearchText);
  const setSelectedCategory = useProductStore(
    (state) => state.setSelectedCategory
  );

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 4500);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load products.");
      }

      setProducts(data);
      pruneFavourites(data.map((product) => product.id));
    } catch (err) {
      setError(err.message || "Unable to fetch products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [pruneFavourites]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleOpenAddForm = () => {
    setSuccessMessage("");
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    setSuccessMessage("");
    setEditingProduct(product);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleFormSuccess = (savedProduct) => {
    if (editingProduct) {
      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product.id === savedProduct.id ? savedProduct : product
        )
      );
      setSuccessMessage(`Product "${savedProduct.name}" updated successfully.`);
    } else {
      setProducts((prevProducts) => [savedProduct, ...prevProducts]);
      setSuccessMessage(`Product "${savedProduct.name}" added successfully.`);
    }

    setShowForm(false);
    setEditingProduct(null);
  };

  const handleRequestDelete = (product) => {
    setSuccessMessage("");
    setDeleteError("");
    setProductToDelete(product);
  };

  const handleCancelDelete = () => {
    if (deleting) {
      return;
    }
    setDeleteError("");
    setProductToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || deleting) {
      return;
    }

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch(`/api/products/${productToDelete.id}`, {
        method: "DELETE",
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(
          data?.error || `Failed to delete product (HTTP ${response.status}).`
        );
      }

      const deletedId = productToDelete.id;
      const deletedName = productToDelete.name;

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== deletedId)
      );
      removeFavourite(deletedId);

      if (editingProduct?.id === deletedId) {
        setShowForm(false);
        setEditingProduct(null);
      }

      setProductToDelete(null);
      setSuccessMessage(`Product "${deletedName}" deleted successfully.`);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchText("");
    setSelectedCategory("All Categories");
    setSortBy("default");
    setShowFavouritesOnly(false);
  };

  const productIdSet = new Set(products.map((product) => Number(product.id)));
  const uniqueCategoriesCount = new Set(
    products.map((product) => product.category).filter(Boolean)
  ).size;
  const favouritesCount = hasMounted
    ? favouriteIds.filter((id) => productIdSet.has(Number(id))).length
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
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
                  d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Mini Product Listing
              </h1>
              <p className="text-sm text-slate-500">
                Manage and browse your products.
              </p>
            </div>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-slate-800 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:outline-none"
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
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              Add Product
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <section
          aria-label="Product statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="animate-fade-in-up rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Products
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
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
                    d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
                  />
                </svg>
              </span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {loading ? "—" : products.length}
            </p>
          </div>

          <div className="animate-fade-in-up rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Categories
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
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
                    d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 6h.008v.008H6V6Z"
                  />
                </svg>
              </span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {loading ? "—" : uniqueCategoriesCount}
            </p>
          </div>

          <div className="animate-fade-in-up rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Favourites
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-red-500 text-red-500"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                  />
                </svg>
              </span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {loading ? "—" : favouritesCount}
            </p>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Products</h2>
              <p className="text-xs text-slate-500">
                Search, filter, sort, and manage catalog items.
              </p>
            </div>
          </div>

          {showForm && (
            <ProductForm
              initialProduct={editingProduct}
              onCancel={handleCancelForm}
              onSuccess={handleFormSuccess}
            />
          )}

          <SearchFilter
            products={products}
            sortBy={sortBy}
            onSortChange={setSortBy}
            showFavouritesOnly={showFavouritesOnly}
            onToggleFavourites={() =>
              setShowFavouritesOnly((prev) => !prev)
            }
            favouritesCount={favouritesCount}
          />

          <ProductList
            products={products}
            loading={loading}
            error={error}
            onRetry={fetchProducts}
            sortBy={sortBy}
            showFavouritesOnly={showFavouritesOnly}
            hasMounted={hasMounted}
            onEdit={handleEditProduct}
            onDelete={handleRequestDelete}
            onAddProduct={handleOpenAddForm}
            onShowAllProducts={() => setShowFavouritesOnly(false)}
            onClearFilters={handleClearFilters}
          />
        </section>
      </main>

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in-up fixed right-4 bottom-4 z-50 flex max-w-md items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg sm:right-6 sm:bottom-6"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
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
                d="m4.5 12.75 6 6 9-13.5"
              />
            </svg>
          </span>
          <span className="flex-1 font-medium">{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss notification"
            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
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
        </div>
      )}

      <DeleteConfirmModal
        product={productToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

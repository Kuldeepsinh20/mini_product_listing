"use client";

import { useCallback, useEffect, useState } from "react";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import ProductForm from "@/components/ProductForm";
import ProductList from "@/components/ProductList";
import SearchFilter from "@/components/SearchFilter";
import useFavouritesStore from "@/store/favouritesStore";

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

  useEffect(() => {
    setHasMounted(true);
  }, []);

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

  const productIdSet = new Set(products.map((product) => Number(product.id)));
  const favouritesCount = hasMounted
    ? favouriteIds.filter((id) => productIdSet.has(Number(id))).length
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Mini Product Listing
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage and browse your products.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Products</h2>

            {!showForm && (
              <button
                type="button"
                onClick={handleOpenAddForm}
                className="inline-flex items-center justify-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Add Product
              </button>
            )}
          </div>

          {successMessage && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
            >
              <span>{successMessage}</span>
              <button
                type="button"
                onClick={() => setSuccessMessage("")}
                className="text-xs font-medium text-green-800 underline hover:text-green-900"
              >
                Dismiss
              </button>
            </div>
          )}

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
          />
        </section>
      </main>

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

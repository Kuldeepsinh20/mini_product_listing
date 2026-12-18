"use client";

import { useCallback, useEffect, useState } from "react";
import ProductForm from "@/components/ProductForm";
import ProductList from "@/components/ProductList";
import SearchFilter from "@/components/SearchFilter";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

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
    } catch (err) {
      setError(err.message || "Unable to fetch products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleOpenForm = () => {
    setSuccessMessage("");
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
  };

  const handleProductAdded = (createdProduct) => {
    setProducts((prevProducts) => [createdProduct, ...prevProducts]);
    setShowForm(false);
    setSuccessMessage(`Product "${createdProduct.name}" added successfully.`);
  };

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
                onClick={handleOpenForm}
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
              onCancel={handleCancelForm}
              onSuccess={handleProductAdded}
            />
          )}

          <SearchFilter products={products} />

          <ProductList
            products={products}
            loading={loading}
            error={error}
            onRetry={fetchProducts}
          />
        </section>
      </main>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";

export default function ProductForm({ onCancel, onSuccess }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) {
      return;
    }

    setFormError("");

    const trimmedName = name.trim();
    const trimmedCategory = category.trim();

    if (!trimmedName) {
      setFormError("Product name is required.");
      return;
    }

    if (!trimmedCategory) {
      setFormError("Category is required.");
      return;
    }

    if (price.trim() === "") {
      setFormError("Price is required.");
      return;
    }

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice)) {
      setFormError("Please enter a valid number for price.");
      return;
    }

    if (parsedPrice < 0) {
      setFormError("Price must not be negative.");
      return;
    }

    if (parsedPrice > 99999999.99) {
      setFormError("Price must not exceed 99999999.99.");
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          category: trimmedCategory,
          price: parsedPrice,
        }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status !== 201 || !data || data.id === undefined) {
        throw new Error(
          data?.error || `Failed to save product (HTTP ${response.status}).`
        );
      }

      setName("");
      setCategory("");
      setPrice("");
      onSuccess(data);
    } catch (error) {
      setFormError(error.message || "Failed to save product.");
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-lg border border-gray-200 bg-white p-5"
    >
      <h3 className="text-base font-semibold text-gray-900">Add New Product</h3>

      {formError && (
        <div
          role="alert"
          className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="product-name"
            className="block text-sm font-medium text-gray-700"
          >
            Product Name
          </label>
          <input
            id="product-name"
            type="text"
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Wireless Headphones"
            className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="block text-sm font-medium text-gray-700"
          >
            Category
          </label>
          <input
            id="product-category"
            type="text"
            maxLength={50}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Audio"
            className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="product-price"
            className="block text-sm font-medium text-gray-700"
          >
            Price
          </label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 2499.00"
            className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save Product"}
        </button>
      </div>
    </form>
  );
}

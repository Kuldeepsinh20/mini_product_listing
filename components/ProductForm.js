"use client";

import { useEffect, useRef, useState } from "react";
import { validateProductInput } from "@/lib/productValidation";

export default function ProductForm({
  initialProduct = null,
  onCancel,
  onSuccess,
}) {
  const isEditMode = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || "");
  const [category, setCategory] = useState(initialProduct?.category || "");
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    setName(initialProduct?.name || "");
    setCategory(initialProduct?.category || "");
    setPrice(initialProduct ? String(initialProduct.price) : "");
    setFormError("");
  }, [initialProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) {
      return;
    }

    setFormError("");

    const validation = validateProductInput({ name, category, price });
    if (validation.error) {
      setFormError(validation.error);
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);

    try {
      const endpoint = isEditMode
        ? `/api/products/${initialProduct.id}`
        : "/api/products";
      const method = isEditMode ? "PUT" : "POST";
      const expectedStatus = isEditMode ? 200 : 201;

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status !== expectedStatus || !data || data.id === undefined) {
        throw new Error(
          data?.error || `Failed to save product (HTTP ${response.status}).`
        );
      }

      if (!isEditMode) {
        setName("");
        setCategory("");
        setPrice("");
      }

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
      className="animate-fade-in-up rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            {isEditMode ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5"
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
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5"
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
            )}
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {isEditMode ? "Edit Product" : "Add New Product"}
            </h3>
            <p className="text-xs text-slate-500">
              {isEditMode
                ? `Updating product #${initialProduct.id}.`
                : "Fill in the details below to add a product to the catalog."}
            </p>
          </div>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="animate-fade-in mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-sm text-red-700"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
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
          <span>{formError}</span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="product-name"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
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
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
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
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="product-price"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Price
          </label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 2499.00"
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-colors focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-slate-800 active:scale-[0.98] disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {submitting && (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 animate-spin"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4Z"
              />
            </svg>
          )}
          {isEditMode
            ? submitting
              ? "Updating..."
              : "Update Product"
            : submitting
              ? "Saving..."
              : "Save Product"}
        </button>
      </div>
    </form>
  );
}

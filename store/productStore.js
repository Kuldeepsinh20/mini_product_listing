import { create } from "zustand";

const useProductStore = create((set) => ({
  products: [],
  searchQuery: "",
  selectedCategory: "All Categories",
  loading: true,
  error: null,

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),

  fetchProducts: async () => {
    set({ loading: true, error: null });

    try {
      const response = await fetch("/api/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load products.");
      }

      set({ products: data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Unable to fetch products. Please try again.",
      });
    }
  },

  addProduct: async (productData) => {
    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to add product.");
    }

    set((state) => ({
      products: [data, ...state.products],
    }));

    return data;
  },
}));

export default useProductStore;

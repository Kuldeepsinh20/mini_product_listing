import { create } from "zustand";

const useProductStore = create((set) => ({
  products: [],
  searchQuery: "",
  selectedCategory: "All",
  loading: false,
  error: null,

  setProducts: (products) => set({ products }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));

export default useProductStore;

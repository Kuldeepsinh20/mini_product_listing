import { create } from "zustand";

const useProductStore = create((set) => ({
  searchText: "",
  selectedCategory: "All Categories",
  setSearchText: (searchText) => set({ searchText }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
}));

export default useProductStore;

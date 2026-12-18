import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const useFavouritesStore = create(
  persist(
    (set, get) => ({
      favouriteIds: [],

      toggleFavourite: (productId) => {
        const numericId = Number(productId);
        if (!Number.isFinite(numericId)) {
          return;
        }

        set((state) => {
          const exists = state.favouriteIds.includes(numericId);
          return {
            favouriteIds: exists
              ? state.favouriteIds.filter((id) => id !== numericId)
              : [...new Set([...state.favouriteIds, numericId])],
          };
        });
      },

      removeFavourite: (productId) => {
        const numericId = Number(productId);
        set((state) => ({
          favouriteIds: state.favouriteIds.filter((id) => id !== numericId),
        }));
      },

      pruneFavourites: (validIds) => {
        const validSet = new Set(validIds.map(Number));
        set((state) => {
          const nextIds = state.favouriteIds.filter((id) => validSet.has(id));
          if (nextIds.length === state.favouriteIds.length) {
            return state;
          }
          return { favouriteIds: nextIds };
        });
      },

      isFavourite: (productId) =>
        get().favouriteIds.includes(Number(productId)),
    }),
    {
      name: "mini-product-listing-favourites",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({ favouriteIds: state.favouriteIds }),
    }
  )
);

export default useFavouritesStore;

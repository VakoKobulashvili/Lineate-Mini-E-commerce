import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (productId: string, stock: number) => void;
  setQuantity: (productId: string, quantity: number, stock: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
};

export const CartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, stock) => {
        if (stock < 1) {
          return;
        }

        set((state) => {
          const existing = state.items.find(
            (item) => item.productId === productId,
          );

          if (!existing) {
            return {
              items: [...state.items, { productId, quantity: 1 }],
            };
          }

          if (existing.quantity >= stock) {
            return state;
          }

          return {
            items: state.items.map((item) =>
              item.productId === productId
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            ),
          };
        });
      },
      setQuantity: (productId, quantity, stock) => {
        if (quantity < 1) {
          set((state) => ({
            items: state.items.filter((item) => item.productId !== productId),
          }));
          return;
        }

        const nextQuantity = Math.min(quantity, Math.max(stock, 0));

        if (nextQuantity < 1) {
          set((state) => ({
            items: state.items.filter((item) => item.productId !== productId),
          }));
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: nextQuantity }
              : item,
          ),
        }));
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        }));
      },
      clear: () => {
        set({ items: [] });
      },
    }),
    {
      name: "lineate-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const TAX_RATE = Number(process.env.EXPO_PUBLIC_TAX_RATE ?? '0.09');
const DELIVERY_CENTS = Number(process.env.EXPO_PUBLIC_DELIVERY_CENTS ?? '299');

export type CartItem = {
  key: string;
  pizza_id: number;
  name: string;
  size: 'small'|'medium'|'large'|'xl';
  unit_price_cents: number;
  quantity: number;
  image_url?: string | null;
};

type CartState = {
  items: Record<string, CartItem>;
  add: (item: Omit<CartItem, 'key'|'quantity'>, qty?: number) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  subtotal: () => number;
  tax: () => number;
  delivery: () => number;
  total: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      add: (item, qty = 1) =>
        set((state) => {
          const key = `${item.pizza_id}:${item.size}`;
          const existing = state.items[key];
          const nextQty = (existing?.quantity ?? 0) + qty;
          return { items: { ...state.items, [key]: { key, ...item, quantity: nextQty } } };
        }),
      inc: (key) =>
        set((state) => {
          const it = state.items[key]; if (!it) return state;
          return { items: { ...state.items, [key]: { ...it, quantity: it.quantity + 1 } } };
        }),
      dec: (key) =>
        set((state) => {
          const it = state.items[key]; if (!it) return state;
          const q = it.quantity - 1;
          if (q <= 0) { const { [key]: _, ...rest } = state.items; return { items: rest }; }
          return { items: { ...state.items, [key]: { ...it, quantity: q } } };
        }),
      remove: (key) => set((state) => { const { [key]: _, ...rest } = state.items; return { items: rest }; }),
      clear: () => set({ items: {} }),
      subtotal: () => Object.values(get().items).reduce((sum, i) => sum + i.unit_price_cents * i.quantity, 0),
      tax: () => Math.round(get().subtotal() * TAX_RATE),
      delivery: () => (Object.keys(get().items).length > 0 ? DELIVERY_CENTS : 0),
      total: () => get().subtotal() + get().tax() + get().delivery(),
    }),
    { name: 'cart', storage: createJSONStorage(() => AsyncStorage), version: 1 }
  )
);

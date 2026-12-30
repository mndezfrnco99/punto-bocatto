import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Producto = {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number; // precio final que se cobra (con descuento si aplica)
  categoria: string;
  imagen: string;
  disponible: boolean;
  permite_takeaway: boolean;
  permite_delivery: boolean;
  precio_original?: number;   // NUEVO: para mostrar tachado en carrito
  descuento_fin?: string;     // NUEVO: ISO fecha fin del descuento (para timer en carrito)
};

type CartItem = Producto & { cantidad: number };

type CartStore = {
  items: CartItem[];
  mesaQr: number | null;
  ultimoPedidoId: number | null;
  addItem: (producto: Producto) => void;
  removeItem: (id: number) => void;
  decreaseItem: (id: number) => void;
  clearCart: () => void;
  setMesaQr: (mesa: number | null) => void;
  setUltimoPedidoId: (id: number | null) => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      mesaQr: null,
      ultimoPedidoId: null,
      addItem: (producto) =>
        set((state) => {
          const itemExistente = state.items.find((item) => item.id === producto.id);
          if (itemExistente) {
            return {
              items: state.items.map((item) =>
                item.id === producto.id
                  ? { ...item, cantidad: item.cantidad + 1 }
                  : item
              ),
            };
          }
          return { items: [...state.items, { ...producto, cantidad: 1 }] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      decreaseItem: (id) =>
        set((state) => {
          const itemExistente = state.items.find((item) => item.id === id);
          if (itemExistente && itemExistente.cantidad > 1) {
            return {
              items: state.items.map((item) =>
                item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
              ),
            };
          }
          return {
            items: state.items.filter((item) => item.id !== id),
          };
        }),
      clearCart: () => set({ items: [] }),
      setMesaQr: (mesa) => set({ mesaQr: mesa }),
      setUltimoPedidoId: (id) => set({ ultimoPedidoId: id }),
    }),
    {
      name: 'carrito-punto-bocatto',
    }
  )
);
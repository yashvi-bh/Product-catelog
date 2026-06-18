import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartWishlistState {
  wishlist: string[]; // Product IDs
  cart: CartItem[];
  wishlistOpen: boolean;
  cartOpen: boolean;
  toggleWishlist: (productId: string) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setWishlistOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
}

export const useCartWishlistStore = create<CartWishlistState>()(
  persist(
    (set) => ({
      wishlist: [],
      cart: [],
      wishlistOpen: false,
      cartOpen: false,
      toggleWishlist: (productId) => set((state) => {
        const exists = state.wishlist.includes(productId);
        if (exists) {
          return { wishlist: state.wishlist.filter((id) => id !== productId) };
        } else {
          return { wishlist: [...state.wishlist, productId] };
        }
      }),
      addToCart: (product) => set((state) => {
        const existing = state.cart.find((item) => item.product.id === product.id);
        if (existing) {
          return {
            cart: state.cart.map((item) =>
              item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ),
            cartOpen: true, // Automatically open cart when adding item
          };
        }
        return { cart: [...state.cart, { product, quantity: 1 }], cartOpen: true };
      }),
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter((item) => item.product.id !== productId),
      })),
      updateCartQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map((item) =>
          item.product.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
        ),
      })),
      clearCart: () => set({ cart: [] }),
      setWishlistOpen: (open) => set({ wishlistOpen: open }),
      setCartOpen: (open) => set({ cartOpen: open }),
    }),
    {
      name: 'aura-catalog-cart-wishlist',
    }
  )
);


"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/api";
import { resolveProductImage } from "@/lib/product-image";

const CartContext = createContext(null);
const STORAGE_KEY = "guptamart-cart";

  function mapDatabaseCart(rows) {
  return rows.map((row) => ({
    id: row.product_id,
    cartItemId: row.cart_item_id,
    name: row.name,
    category: row.category,
    unit: row.unit,
    price: Number(row.price),
    image: resolveProductImage({
      name: row.name,
      image_url: row.image_url,
    }),
    quantity: Number(row.quantity),
    stock: Number(row.stock),
  }));
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUser] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCartReady, setIsCartReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  // Load guest cart from LocalStorage
useEffect(() => {
  let storedCart = [];

  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);

    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);

      if (Array.isArray(parsedCart)) {
        storedCart = parsedCart;
      }
    }
  } catch (error) {
    console.error("Failed to load cart:", error);
  }

  const timer = setTimeout(() => {
    setCartItems(storedCart);
    setIsHydrated(true);
  }, 0);

  return () => clearTimeout(timer);
}, []);

  // Listen for Firebase authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Save guest cart and sync logged-in cart
  useEffect(() => {
    if (!isHydrated || !authReady) return;

    if (!user) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(cartItems)
    );
  } catch (error) {
    console.error("Failed to save cart:", error);
  }

  const timer = setTimeout(() => {
    setIsCartReady(true);
  }, 0);

  return () => clearTimeout(timer);
}

    let cancelled = false;

    async function syncCart() {
      setIsSyncing(true);

      try {
        // Check whether the MySQL user exists
        await api.get("/users/check");

        // Ensure cart exists
        await api.post("/cart");

        // Read guest cart before merging
        const savedCart = localStorage.getItem(STORAGE_KEY);
        const guestItems = savedCart ? JSON.parse(savedCart) : [];

        if (Array.isArray(guestItems) && guestItems.length > 0) {
          for (const item of guestItems) {
            await api.post("/cart/items", {
              product_id: item.id,
              quantity: item.quantity,
            });
          }
        }

        // Fetch latest database cart
        const response = await api.get("/cart");

        if (!cancelled) {
          setCartItems(mapDatabaseCart(response.data.cart || []));
          localStorage.removeItem(STORAGE_KEY);
          setIsCartReady(true);
        }
      } catch (error) {
  console.error("Cart sync status:", error.response?.status);
  console.error("Cart sync backend message:", error.response?.data);
  console.error("Cart sync request:", error.config?.data);
}
      finally {
        if (!cancelled) {
          setIsSyncing(false);
          setIsCartReady(true);
        }
      }
    }

    syncCart();

    return () => {
      cancelled = true;
    };
  }, [user?.uid, isHydrated, authReady]);

  // Fetch latest database cart after a successful operation
  async function refreshCart() {
    const response = await api.get("/cart");
    setCartItems(mapDatabaseCart(response.data.cart || []));
  }

  // ADD TO CART
  async function addToCart(product, quantity = 1) {
    const requestedQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1)
    );

    const stockValue = Number(product.stock);
    const stock = Number.isFinite(stockValue) && stockValue >= 0
      ? stockValue
      : 1;

    if (stock <= 0) return;

    if (user) {
      try {
        await api.post("/cart/items", {
          product_id: product.id,
          quantity: requestedQuantity,
        });

        await refreshCart();
      } catch (error) {
        console.error(
          "Add to cart failed:",
          error.response?.data?.message || error.message
        );
      }

      return;
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                stock,
                quantity: Math.min(
                  item.quantity + requestedQuantity,
                  stock
                ),
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          unit: product.unit,
          price: Number(product.price),
          image: resolveProductImage(product),
          quantity: Math.min(requestedQuantity, stock),
          stock,
        },
      ];
    });
  }

  // UPDATE QUANTITY
  async function updateQuantity(productId, quantity) {
    const newQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1)
    );

    const item = cartItems.find(
      (cartItem) => cartItem.id === productId
    );

    if (!item) return;

    const finalQuantity = Math.min(
      newQuantity,
      Number(item.stock ?? 20)
    );

    if (user) {
      try {
        await api.put(`/cart/items/${item.cartItemId}`, {
          quantity: finalQuantity,
        });

        await refreshCart();
      } catch (error) {
        console.error(
          "Update cart failed:",
          error.response?.data?.message || error.message
        );
      }

      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((cartItem) =>
        cartItem.id === productId
          ? { ...cartItem, quantity: finalQuantity }
          : cartItem
      )
    );
  }

  // REMOVE ITEM
  async function removeFromCart(productId) {
    const item = cartItems.find(
      (cartItem) => cartItem.id === productId
    );

    if (!item) return;

    if (user) {
      try {
        await api.delete(`/cart/items/${item.cartItemId}`);
        await refreshCart();
      } catch (error) {
        console.error(
          "Remove cart item failed:",
          error.response?.data?.message || error.message
        );
      }

      return;
    }

    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
  }

  // CLEAR CART
async function clearCart() {
  setCartItems([]);
}

  const cartCount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + Number(item.quantity),
        0
      ),
    [cartItems]
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + Number(item.price) * Number(item.quantity),
        0
      ),
    [cartItems]
  );

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    subtotal,
    isHydrated,
    isSyncing,
    isCartReady,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}

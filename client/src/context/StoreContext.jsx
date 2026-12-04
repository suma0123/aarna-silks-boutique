import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../utils/api.js';

const StoreContext = createContext(null);

const CART_STORAGE_KEY = 'aarna_silks_cart_v1';
const WISHLIST_STORAGE_KEY = 'aarna_silks_wishlist_v1';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [config, setConfig] = useState({
    storeName: 'Aarna Silks',
    whatsappNumber: '919876543210',
    storeEmail: 'concierge@aarnasilks.com',
    storePhone: '+91 98765 43210',
    storeAddress: '14 Heritage Silk Arcade, T. Nagar, Chennai, Tamil Nadu 600017',
    instagramHandle: '@aarnasilks',
    announcementText: 'PREPAID ORDERS ONLY  •  SECURE CHECKOUT',
    footerAnnouncement: 'Prepaid orders only • No returns or exchanges',
    shippingFee: 0,
    currencySymbol: '₹',
    prepaidOnly: true,
    razorpayConfigured: false,
    razorpayKeyId: null,
    sandboxModeAvailable: true
  });
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState(() => readJsonStorage(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readJsonStorage(WISHLIST_STORAGE_KEY, []));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeProductForWhatsApp, setActiveProductForWhatsApp] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshStorefront = useCallback(async () => {
    try {
      const [cfg, cats] = await Promise.all([
        apiRequest('/api/config'),
        apiRequest('/api/categories')
      ]);
      if (cfg) setConfig(cfg);
      if (Array.isArray(cats)) setCategories(cats);
    } catch (err) {
      console.error('Failed to load store config/categories:', err);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota
    }
  }, [wishlist]);

  const addToCart = useCallback(
    (product, quantity = 1, selectedColor = '') => {
      if (!product || product.stock <= 0) {
        showToast('This saree is currently out of stock.', 'error');
        return false;
      }

      const color = selectedColor || product.availableColors?.[0] || 'Classic';
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.selectedColor === color
        );
        if (idx > -1) {
          const next = [...prev];
          const desired = Math.min(product.stock, next[idx].quantity + quantity);
          next[idx] = {
            ...next[idx],
            quantity: desired,
            price: product.price,
            stock: product.stock,
            image: product.primaryImage || product.images?.[0]?.url || next[idx].image
          };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.primaryImage || product.images?.[0]?.url || '',
            selectedColor: color,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
            stock: product.stock
          }
        ];
      });
      showToast(`Added "${product.name}" to your shopping bag.`, 'success');
      return true;
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId, selectedColor, nextQty) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.selectedColor === selectedColor) {
            const clamped = Math.min(item.stock || 20, Math.max(0, nextQty));
            return { ...item, quantity: clamped };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId, selectedColor) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.selectedColor === selectedColor)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      if (!product) return;
      setWishlist((prev) => {
        const exists = prev.some((w) => w.id === product.id);
        if (exists) {
          showToast(`Removed "${product.name}" from wishlist.`, 'info');
          return prev.filter((w) => w.id !== product.id);
        }
        showToast(`Saved "${product.name}" to your wishlist.`, 'success');
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.primaryImage || product.images?.[0]?.url || ''
          }
        ];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.some((w) => w.id === productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      config,
      categories,
      refreshStorefront,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      cartDrawerOpen,
      setCartDrawerOpen,
      searchOpen,
      setSearchOpen,
      toast,
      showToast,
      activeProductForWhatsApp,
      setActiveProductForWhatsApp
    }),
    [
      config,
      categories,
      refreshStorefront,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      cartDrawerOpen,
      searchOpen,
      toast,
      showToast,
      activeProductForWhatsApp
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

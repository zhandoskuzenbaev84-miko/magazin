import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';

const STORAGE_KEYS = {
  CART: 'faceshop_cart_v1',
  FAVORITES: 'faceshop_favorites_v1',
  PROFILES: 'faceshop_demo_profiles_v1',
  CURRENT_USER: 'faceshop_current_demo_user_v1',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readJson(STORAGE_KEYS.CART, []));
  const [favorites, setFavorites] = useState(() => readJson(STORAGE_KEYS.FAVORITES, []));
  const [profiles, setProfiles] = useState(() => readJson(STORAGE_KEYS.PROFILES, []));
  const [currentUser, setCurrentUser] = useState(() =>
    readJson(STORAGE_KEYS.CURRENT_USER, null)
  );

  // Katalog filtri va boshqaruvi
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('tab');
      if (param === 'catalog' || param === 'cart' || param === 'favorites' || param === 'profile') {
        return param;
      }
    }
    return 'catalog';
  }); // 'catalog' | 'cart' | 'favorites' | 'profile'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
  const [detailProduct, setDetailProduct] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => writeJson(STORAGE_KEYS.CART, cart), [cart]);
  useEffect(() => writeJson(STORAGE_KEYS.FAVORITES, favorites), [favorites]);
  useEffect(() => writeJson(STORAGE_KEYS.PROFILES, profiles), [profiles]);
  useEffect(() => writeJson(STORAGE_KEYS.CURRENT_USER, currentUser), [currentUser]);

  const showToast = (message, tone = 'teal') => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchCategory =
        selectedCategory === 'Barchasi' || product.category === selectedCategory;
      const matchSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [searchQuery, selectedCategory]);

  // Filtr o'zgarganda tanlangan indeksni chegarada ushlab turish
  useEffect(() => {
    if (selectedProductIndex >= filteredProducts.length) {
      setSelectedProductIndex(0);
    }
  }, [filteredProducts.length, selectedProductIndex]);

  const selectedProduct = filteredProducts[selectedProductIndex] || null;

  const selectNextProduct = () => {
    if (filteredProducts.length === 0) return;
    setSelectedProductIndex((prev) => {
      const next = (prev + 1) % filteredProducts.length;
      const nextProd = filteredProducts[next];
      if (nextProd) {
        showToast(`Tanlandi: ${nextProd.name}`);
      }
      return next;
    });
  };

  const addToCart = (product) => {
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`"${product.name}" savatga qo‘shildi`);
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  /**
   * Faqat demo ism va email saqlanadi; rasm, yuz vektori yoki biometrik ma'lumot saqlanmaydi.
   */
  const confirmDemoLogin = ({ name, email }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanName || !cleanEmail) {
      return { ok: false, error: 'Iltimos, demo ism va emailni kiriting.' };
    }

    const profile = {
      id: cleanEmail,
      name: cleanName,
      email: cleanEmail,
      updatedAt: new Date().toISOString(),
    };

    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === profile.id);
      if (exists) {
        return prev.map((p) => (p.id === profile.id ? profile : p));
      }
      return [profile, ...prev];
    });
    setCurrentUser(profile);
    showToast(`Xush kelibsiz, ${profile.name}!`);
    return { ok: true, profile };
  };

  const logoutDemo = () => {
    setCurrentUser(null);
    showToast('Demo profildan chiqildi', 'slate');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const value = {
    products: PRODUCTS,
    filteredProducts,
    cart,
    cartCount,
    cartTotal,
    favorites,
    profiles,
    currentUser,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedProductIndex,
    setSelectedProductIndex,
    selectedProduct,
    selectNextProduct,
    detailProduct,
    setDetailProduct,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleFavorite,
    confirmDemoLogin,
    logoutDemo,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

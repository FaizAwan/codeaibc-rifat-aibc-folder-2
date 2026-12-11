import React, { createContext, useContext, useEffect, useState } from 'react';
import { DELIVERY_CITIES, PRODUCTS } from '../data/catalog';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  user: 'daraz_user_v1',
  cart: 'daraz_cart_v1',
  wishlist: 'daraz_wishlist_v1',
  orders: 'daraz_orders_v1',
  vouchers: 'daraz_vouchers_v1',
  reviews: 'daraz_reviews_v1',
  qna: 'daraz_qna_v1',
  searches: 'daraz_searches_v1',
  city: 'daraz_city_v1',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_DEMO_ORDERS = [
  {
    id: 'DZ-984210',
    date: '2026-11-24',
    status: 'Delivered',
    paymentMethod: 'Cash on Delivery',
    address: {
      fullName: 'Ahmar Ali',
      phone: '0300-1234567',
      city: 'Lahore — DHA Phase 5',
      street: 'House 42, Street 11, Sector K',
    },
    subtotal: 4799,
    shipping: 0,
    discount: 0,
    total: 4799,
    items: [
      {
        productId: 'dz-102',
        title: PRODUCTS[1].title,
        price: PRODUCTS[1].price,
        quantity: 1,
        color: 'Matte Black',
        colorHex: '#18181B',
        size: 'Standard Edition',
        sellerName: PRODUCTS[1].seller.name,
        visual: PRODUCTS[1].visual,
      },
    ],
  },
];

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => loadJSON(STORAGE_KEYS.user, null));
  const [cart, setCart] = useState(() => loadJSON(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState(() => loadJSON(STORAGE_KEYS.wishlist, ['dz-101', 'dz-105']));
  const [orders, setOrders] = useState(() => loadJSON(STORAGE_KEYS.orders, DEFAULT_DEMO_ORDERS));
  const [claimedVouchers, setClaimedVouchers] = useState(() => loadJSON(STORAGE_KEYS.vouchers, ['DARAZ10']));
  const [customReviews, setCustomReviews] = useState(() => loadJSON(STORAGE_KEYS.reviews, {}));
  const [customQna, setCustomQna] = useState(() => loadJSON(STORAGE_KEYS.qna, {}));
  const [recentSearches, setRecentSearches] = useState(() =>
    loadJSON(STORAGE_KEYS.searches, ['Samsung Galaxy', 'ANC Earbuds', 'Coffee Maker', 'Sneakers'])
  );
  const [selectedCity, setSelectedCity] = useState(() => loadJSON(STORAGE_KEYS.city, DELIVERY_CITIES[0].name));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.vouchers, JSON.stringify(claimedVouchers));
  }, [claimedVouchers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(customReviews));
  }, [customReviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.qna, JSON.stringify(customQna));
  }, [customQna]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.searches, JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.city, JSON.stringify(selectedCity));
  }, [selectedCity]);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const loginDemo = () => {
    const demo = {
      name: 'Ahmar Ali',
      email: 'ahmar@daraz-demo.pk',
      phone: '0300-1234567',
      city: selectedCity,
      address: 'House 42, Street 11, Sector K, DHA Phase 5',
    };
    setUser(demo);
    showToast('Welcome back, Ahmar Ali!');
  };

  const loginCustom = (userData) => {
    setUser({
      name: userData.name || 'Daraz Shopper',
      email: userData.email,
      phone: userData.phone || '0300-0000000',
      city: selectedCity,
      address: userData.address || 'Main Boulevard, Gulberg III',
    });
    showToast(`Signed in as ${userData.name || userData.email}`);
  };

  const logout = () => {
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  const addToCart = (product, options = {}) => {
    const colorObj = options.color || product.colors[0];
    const size = options.size || product.sizes[0];
    const quantity = options.quantity || 1;
    const key = `${product.id}__${colorObj.name}__${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.quantity + quantity, 10), selected: true }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          title: product.title,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity,
          color: colorObj.name,
          colorHex: colorObj.hex,
          size,
          sellerName: product.seller.name,
          isMall: product.seller.isMall,
          freeShipping: product.freeShipping,
          visual: product.visual,
          selected: true,
        },
      ];
    });
    showToast(`Added "${product.title.slice(0, 32)}..." to cart`);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const nextQty = Math.max(1, Math.min(10, item.quantity + delta));
        return { ...item, quantity: nextQty };
      })
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    showToast('Item removed from cart', 'info');
  };

  const toggleCartItem = (key) => {
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, selected: !item.selected } : item))
    );
  };

  const toggleAllCart = (selected) => {
    setCart((prev) => prev.map((item) => ({ ...item, selected })));
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from Wishlist', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to Wishlist');
      return [productId, ...prev];
    });
  };

  const claimVoucher = (code) => {
    setClaimedVouchers((prev) => {
      if (prev.includes(code)) {
        showToast(`Voucher ${code} is already in your wallet`, 'info');
        return prev;
      }
      showToast(`Voucher ${code} collected!`);
      return [...prev, code];
    });
  };

  const addSearchHistory = (query) => {
    const clean = query.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  };

  const addProductReview = (productId, review) => {
    const entry = {
      id: `rev-${Date.now()}`,
      user: user?.name || review.user || 'Verified Buyer',
      rating: review.rating,
      date: new Date().toISOString().slice(0, 10),
      verified: true,
      comment: review.comment,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [entry, ...(prev[productId] || [])],
    }));
    showToast('Thank you! Your review has been posted.');
  };

  const addProductQuestion = (productId, questionText) => {
    const entry = {
      id: `qna-${Date.now()}`,
      question: questionText,
      answer: 'Thank you for your question! This item is in stock and ships within 24 hours with full warranty.',
      askedBy: user?.name || 'Daraz Customer',
    };
    setCustomQna((prev) => ({
      ...prev,
      [productId]: [entry, ...(prev[productId] || [])],
    }));
    showToast('Question submitted to seller');
  };

  const placeOrder = ({ items, address, paymentMethod, subtotal, shipping, discount, total, removeFromCartKeys }) => {
    const newOrder = {
      id: `DZ-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'Processing',
      paymentMethod,
      address,
      subtotal,
      shipping,
      discount,
      total,
      items,
    };
    setOrders((prev) => [newOrder, ...prev]);
    if (removeFromCartKeys && removeFromCartKeys.length > 0) {
      setCart((prev) => prev.filter((item) => !removeFromCartKeys.includes(item.key)));
    }
    showToast(`Order ${newOrder.id} placed successfully!`);
    return newOrder;
  };

  const cancelOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId && ord.status === 'Processing' ? { ...ord, status: 'Cancelled' } : ord))
    );
    showToast(`Order ${orderId} cancelled`, 'info');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        loginDemo,
        loginCustom,
        logout,
        cart,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleCartItem,
        toggleAllCart,
        wishlist,
        toggleWishlist,
        orders,
        placeOrder,
        cancelOrder,
        claimedVouchers,
        claimVoucher,
        customReviews,
        addProductReview,
        customQna,
        addProductQuestion,
        recentSearches,
        addSearchHistory,
        selectedCity,
        setSelectedCity,
        toasts,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

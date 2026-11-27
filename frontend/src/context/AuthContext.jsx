import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('krushi_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('krushi_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('krushi_token'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('krushi_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.success) {
            setUser(res.data.user);
            setProfile(res.data.profile);
            localStorage.setItem('krushi_user', JSON.stringify(res.data.user));
            localStorage.setItem('krushi_profile', JSON.stringify(res.data.profile));
          }
        } catch (err) {
          logout();
        }
      }
    };

    checkAuth();

    const handleAuthChange = () => {
      setUser(null);
      setProfile(null);
      setToken(null);
    };
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  const login = async (mobile, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { mobile, password });
      if (res.success) {
        const { token, user, profile } = res.data;
        localStorage.setItem('krushi_token', token);
        localStorage.setItem('krushi_user', JSON.stringify(user));
        localStorage.setItem('krushi_profile', JSON.stringify(profile));
        setToken(token);
        setUser(user);
        setProfile(profile);
        return { success: true, user, role: user.role };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed.' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', userData);
      if (res.success) {
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed.' };
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (mobile, otp) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { mobile, otp });
      if (res.success) {
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message || 'OTP verification failed.' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('krushi_token');
    localStorage.removeItem('krushi_user');
    localStorage.removeItem('krushi_profile');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
        localStorage.setItem('krushi_user', JSON.stringify(res.data.user));
        localStorage.setItem('krushi_profile', JSON.stringify(res.data.profile));
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('krushi_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync cart with backend when customer logs in
  useEffect(() => {
    if (user?.role === 'CUSTOMER') {
      api.get('/customers/cart')
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            setCartItems(res.data);
            localStorage.setItem('krushi_cart', JSON.stringify(res.data));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const addToCart = async (product, quantity = 1) => {
    const qty = Number(quantity) || 1;
    let updated = [...cartItems];
    const existingIndex = updated.findIndex(
      (item) => (item.productId?._id || item.productId) === (product._id || product.id)
    );

    if (existingIndex > -1) {
      updated[existingIndex].quantity += qty;
    } else {
      updated.push({
        productId: product,
        quantity: qty,
        addedAt: new Date(),
      });
    }

    setCartItems(updated);
    localStorage.setItem('krushi_cart', JSON.stringify(updated));

    if (user?.role === 'CUSTOMER') {
      try {
        await api.post('/customers/cart', {
          productId: product._id || product.id,
          quantity: qty,
        });
      } catch (e) {
        console.error('Error syncing cart to backend:', e);
      }
    }
  };

  const removeFromCart = async (productId) => {
    const updated = cartItems.filter(
      (item) => (item.productId?._id || item.productId) !== productId
    );
    setCartItems(updated);
    localStorage.setItem('krushi_cart', JSON.stringify(updated));

    if (user?.role === 'CUSTOMER') {
      try {
        await api.delete(`/customers/cart/${productId}`);
      } catch (e) {
        console.error('Error syncing cart delete:', e);
      }
    }
  };

  const updateCartQty = async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    const updated = cartItems.map((item) => {
      if ((item.productId?._id || item.productId) === productId) {
        return { ...item, quantity };
      }
      return item;
    });
    setCartItems(updated);
    localStorage.setItem('krushi_cart', JSON.stringify(updated));

    if (user?.role === 'CUSTOMER') {
      try {
        await api.put('/customers/cart', {
          items: updated.map((it) => ({
            productId: it.productId?._id || it.productId,
            quantity: it.quantity,
          })),
        });
      } catch (e) {
        console.error('Error syncing cart update:', e);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    localStorage.removeItem('krushi_cart');
    if (user?.role === 'CUSTOMER') {
      try {
        await api.delete('/customers/cart');
      } catch (e) {
        console.error('Error syncing clear cart:', e);
      }
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const cartTotal = cartItems.reduce((acc, item) => {
    const p = item.productId || {};
    const price = p.expectedPrice || p.minBidPrice || 0;
    return acc + price * (item.quantity || 1);
  }, 0);

  const role = user?.role || null;
  const isFarmer = role === 'FARMER';
  const isBuyer = role === 'BUYER' || role === 'TRADER';
  const isCustomer = role === 'CUSTOMER';
  const isAdmin = role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        role,
        isFarmer,
        isBuyer,
        isCustomer,
        isAdmin,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        verifyOtp,
        logout,
        updateProfile,
        cartItems,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


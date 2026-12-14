import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  CartItem,
  ChefReview,
  City,
  FoodCulture,
  HomeChef,
  Language,
  MarketplaceConfig,
  MarketplaceOrder,
  MealPackage,
  MenuCategory,
  MenuItem,
  SuccessStory,
  UserAccount,
} from '../types/marketplace.ts';
import { apiFetch, getStoredToken, setStoredToken } from '../utils/api.ts';

export type AppRoute =
  | { page: 'home' }
  | { page: 'explore'; cityId?: string; areaId?: string; cultureId?: string; query?: string }
  | { page: 'cities' }
  | { page: 'city'; cityId: string; areaId?: string }
  | { page: 'cultures' }
  | { page: 'culture'; cultureId: string }
  | { page: 'chef'; chefId: string; initialTab?: string }
  | { page: 'join-chef' }
  | { page: 'packages' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'account' }
  | { page: 'chef-studio' }
  | { page: 'admin' }
  | { page: 'policy'; section: 'faq' | 'privacy' | 'terms' | 'food-safety' | 'refund' };

interface BootstrapResponse {
  cities: City[];
  cultures: FoodCulture[];
  menuCategories: MenuCategory[];
  chefs: HomeChef[];
  reviews: ChefReview[];
  packages: MealPackage[];
  stories: SuccessStory[];
  config: MarketplaceConfig;
}

interface AuthMeResponse {
  user: UserAccount;
  chefProfile: HomeChef | null;
  customerOrders: MarketplaceOrder[];
  chefOrders: MarketplaceOrder[];
}

interface MarketplaceContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  loading: boolean;
  cities: City[];
  cultures: FoodCulture[];
  menuCategories: MenuCategory[];
  chefs: HomeChef[];
  reviews: ChefReview[];
  packages: MealPackage[];
  stories: SuccessStory[];
  config: MarketplaceConfig | null;
  user: UserAccount | null;
  chefProfile: HomeChef | null;
  customerOrders: MarketplaceOrder[];
  chefOrders: MarketplaceOrder[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  addToCart: (item: MenuItem, chef: HomeChef, qty?: number) => void;
  updateCartQty: (menuItemId: string, qty: number) => void;
  clearCart: () => void;
  toggleFavoriteChef: (chefId: string) => Promise<void>;
  refreshData: () => Promise<void>;
  loginWithToken: (token: string, user: UserAccount) => Promise<void>;
  logout: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const CART_STORAGE_KEY = 'gharkazaiqa_cart';
const LANG_STORAGE_KEY = 'gharkazaiqa_lang';

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const [loading, setLoading] = useState(true);

  const [cities, setCities] = useState<City[]>([]);
  const [cultures, setCultures] = useState<FoodCulture[]>([]);
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [chefs, setChefs] = useState<HomeChef[]>([]);
  const [reviews, setReviews] = useState<ChefReview[]>([]);
  const [packages, setPackages] = useState<MealPackage[]>([]);
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [config, setConfig] = useState<MarketplaceConfig | null>(null);

  const [user, setUser] = useState<UserAccount | null>(null);
  const [chefProfile, setChefProfile] = useState<HomeChef | null>(null);
  const [customerOrders, setCustomerOrders] = useState<MarketplaceOrder[]>([]);
  const [chefOrders, setChefOrders] = useState<MarketplaceOrder[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const boot = await apiFetch<BootstrapResponse>('/api/bootstrap');
      setCities(boot.cities);
      setCultures(boot.cultures);
      setMenuCategories(boot.menuCategories);
      setChefs(boot.chefs);
      setReviews(boot.reviews);
      setPackages(boot.packages);
      setStories(boot.stories);
      setConfig(boot.config);

      const token = getStoredToken();
      if (token) {
        try {
          const me = await apiFetch<AuthMeResponse>('/api/auth/me');
          setUser(me.user);
          setChefProfile(me.chefProfile);
          setCustomerOrders(me.customerOrders);
          setChefOrders(me.chefOrders);
        } catch {
          setStoredToken(null);
          setUser(null);
          setChefProfile(null);
          setCustomerOrders([]);
          setChefOrders([]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const loginWithToken = useCallback(
    async (token: string, nextUser: UserAccount) => {
      setStoredToken(token);
      setUser(nextUser);
      await refreshData();
    },
    [refreshData]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setChefProfile(null);
    setCustomerOrders([]);
    setChefOrders([]);
    navigate({ page: 'home' });
    showToast(lang === 'ur' ? 'آپ لاگ آؤٹ ہو چکے ہیں۔' : 'Signed out successfully.');
  }, [lang, navigate, showToast]);

  const addToCart = useCallback(
    (menuItem: MenuItem, chef: HomeChef, qty = 1) => {
      setCart((prev) => {
        if (prev.length > 0 && prev[0].chefId !== chef.id) {
          // Keep cart single-chef for fresh single-kitchen dispatch; replace cleanly
          return [{ menuItem, chefId: chef.id, chefName: chef.fullName, quantity: Math.max(menuItem.minOrderQty || 1, qty) }];
        }
        const existing = prev.find((i) => i.menuItem.id === menuItem.id);
        if (existing) {
          return prev.map((i) =>
            i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [...prev, { menuItem, chefId: chef.id, chefName: chef.fullName, quantity: Math.max(menuItem.minOrderQty || 1, qty) }];
      });
      showToast(
        lang === 'ur'
          ? `${menuItem.nameUr} ٹوکری میں شامل کر دیا گیا`
          : `Added ${menuItem.nameEn} to your basket`
      );
      setCartOpen(true);
    },
    [lang, showToast]
  );

  const updateCartQty = useCallback((menuItemId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => i.menuItem.id !== menuItemId)
        : prev.map((i) => (i.menuItem.id === menuItemId ? { ...i, quantity: qty } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleFavoriteChef = useCallback(
    async (chefId: string) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      try {
        const res = await apiFetch<{ favoriteChefIds: string[] }>('/api/users/favorites', {
          method: 'POST',
          body: JSON.stringify({ chefId }),
        });
        setUser((prev) => (prev ? { ...prev, favoriteChefIds: res.favoriteChefIds } : prev));
        showToast(
          res.favoriteChefIds.includes(chefId)
            ? lang === 'ur'
              ? 'پسندیدہ شیف میں محفوظ ہو گیا'
              : 'Saved to favorite chefs'
            : lang === 'ur'
            ? 'پسندیدہ فہرست سے ہٹا دیا گیا'
            : 'Removed from favorites'
        );
      } catch (err) {
        showToast((err as Error).message);
      }
    },
    [lang, showToast, user]
  );

  return (
    <MarketplaceContext.Provider
      value={{
        lang,
        setLang,
        route,
        navigate,
        loading,
        cities,
        cultures,
        menuCategories,
        chefs,
        reviews,
        packages,
        stories,
        config,
        user,
        chefProfile,
        customerOrders,
        chefOrders,
        cart,
        cartOpen,
        setCartOpen,
        authModalOpen,
        setAuthModalOpen,
        toast,
        showToast,
        addToCart,
        updateCartQty,
        clearCart,
        toggleFavoriteChef,
        refreshData,
        loginWithToken,
        logout,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}

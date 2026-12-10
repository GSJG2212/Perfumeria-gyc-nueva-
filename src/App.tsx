import { onAuthStateChanged, User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AtelierSection } from './components/AtelierSection';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { UserAccountModal } from './components/UserAccountModal';
import { auth } from './firebase';
import {
  ensureFreshVerifiedToken,
  fetchCustomerUserProfile,
  subscribeCustomerOrders,
  subscribeStoreConfig,
  syncCustomerUserProfile,
} from './services/ordersService';
import {
  CartItem,
  OrderPayload,
  OrderRecord,
  Perfume,
  StoreConfig,
  StorePageRoute,
  UserProfile,
} from './types/perfume';
import { calculateCartTotals, DEFAULT_STORE_CONFIG } from './utils/commerce';
import { syncCatalogJsonLd, syncPageSeo } from './utils/seo';

const CART_STORAGE_KEY = 'gyc_perfumes_cart_v1';
const PROFILE_STORAGE_KEY = 'gyc_user_profile_v1';
const ORDER_HISTORY_STORAGE_KEY = 'gyc_user_orders_v1';

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  phone: '',
  email: '',
  shippingAddress: '',
  city: '',
  preferredFamily: 'Oud',
};

function parseRouteFromHash(): StorePageRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'perfumes' || hash === 'coleccion') return 'perfumes';
  if (hash === 'vision' || hash === 'tradicion' || hash === 'atelier') return 'vision';
  if (hash === 'contacto') return 'contacto';
  if (hash === 'admin') return 'admin';
  return 'inicio';
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROFILE, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function loadOrderHistory(): Array<OrderPayload & { createdAtMs: number }> {
  try {
    const raw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<StorePageRoute>(parseRouteFromHash);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [userProfile, setUserProfile] = useState<UserProfile>(loadInitialProfile);
  const [orderHistory, setOrderHistory] =
    useState<Array<OrderPayload & { createdAtMs: number }>>(loadOrderHistory);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [authRefreshTick, setAuthRefreshTick] = useState(0);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setAuthRefreshTick((t) => t + 1);
    });
    const unsubConfig = subscribeStoreConfig((cfg) => {
      setStoreConfig(cfg);
    });
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'registro' || hash === 'cuenta') {
        setAccountOpen(true);
      }
      setActiveRoute(parseRouteFromHash());
    };
    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    if (initialHash === 'registro' || initialHash === 'cuenta') {
      setAccountOpen(true);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => {
      unsubAuth();
      unsubConfig();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) {
      setCloudOrders([]);
      return;
    }

    let cancelled = false;
    let unsubOrders: (() => void) | null = null;

    void (async () => {
      const tokenReady = await ensureFreshVerifiedToken(currentUser);
      if (cancelled || !tokenReady) return;

      unsubOrders = subscribeCustomerOrders(currentUser.uid, (orders) => {
        if (!cancelled) {
          setCloudOrders(orders);
        }
      });

      fetchCustomerUserProfile(currentUser.uid)
        .then((cloudProfile) => {
          if (cancelled) return;
          if (cloudProfile) {
            setUserProfile(cloudProfile);
            try {
              window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cloudProfile));
            } catch {
              // Ignore storage error
            }
          } else {
            const currentLocal = loadInitialProfile();
            const localEmail = currentLocal.email.trim().toLowerCase();
            const authEmail = (currentUser.email ?? '').trim().toLowerCase();
            if (currentLocal.fullName && localEmail && localEmail === authEmail) {
              void syncCustomerUserProfile(currentUser.uid, currentLocal).catch(() => {});
            }
          }
        })
        .catch(() => {});
    })();

    return () => {
      cancelled = true;
      unsubOrders?.();
    };
  }, [user?.uid, user?.emailVerified, authRefreshTick]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    syncCatalogJsonLd();
  }, []);

  useEffect(() => {
    syncPageSeo(activeRoute);
  }, [activeRoute]);

  const totals = calculateCartTotals(cartItems, storeConfig);

  const handleNavigateRoute = (route: StorePageRoute) => {
    setActiveRoute(route);
    const nextHash = route === 'inicio' ? '' : `#${route}`;
    if (nextHash) {
      window.history.replaceState(null, '', nextHash);
    } else {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = (nextProfile: UserProfile) => {
    setUserProfile(nextProfile);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
    } catch {
      // Ignore storage error
    }
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.emailVerified) {
      void syncCustomerUserProfile(currentUser.uid, nextProfile).catch(() => {});
    }
  };

  const handleOrderSubmitted = (order: OrderPayload) => {
    const entry = { ...order, createdAtMs: Date.now() };
    setOrderHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 20);
      try {
        window.localStorage.setItem(ORDER_HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  const handleAddToCart = (
    perfume: Perfume,
    volume: string,
    unitPrice: number,
    quantityToAdd: number = 1
  ) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.perfumeId === perfume.id && item.volume === volume
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: Math.min(20, item.quantity + quantityToAdd) }
            : item
        );
      }
      if (prev.length >= 10) {
        return prev;
      }
      return [
        ...prev,
        {
          perfumeId: perfume.id,
          name: perfume.name,
          volume,
          unitPrice,
          quantity: Math.min(20, Math.max(1, quantityToAdd)),
          image: perfume.image,
        },
      ];
    });
  };

  const handleUpdateQuantity = (perfumeId: string, volume: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.perfumeId === perfumeId && item.volume === volume
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (perfumeId: string, volume: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.perfumeId === perfumeId && item.volume === volume))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#0B1D3A]">
        <Header
          activeRoute={activeRoute}
          cartCount={totals.itemCount}
          hasSavedProfile={Boolean(userProfile.fullName)}
          accountOpen={accountOpen}
          onOpenCart={() => setCartOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onNavigate={handleNavigateRoute}
        />

        <main className="flex-1">
          {activeRoute === 'admin' && (
            <AdminPanel
              user={user}
              authReady={authReady}
              storeConfig={storeConfig}
              onBackToStore={() => handleNavigateRoute('inicio')}
            />
          )}

          {activeRoute === 'inicio' && (
            <HeroSection
              storeConfig={storeConfig}
              onNavigate={handleNavigateRoute}
            />
          )}

          {activeRoute === 'perfumes' && (
            <CatalogSection
              onSelectPerfume={setSelectedPerfume}
              onAddToCart={(perfume, volume, price) =>
                handleAddToCart(perfume, volume, price, 1)
              }
            />
          )}

          {activeRoute === 'vision' && (
            <AtelierSection onNavigate={handleNavigateRoute} />
          )}

          {activeRoute === 'contacto' && (
            <ContactSection savedProfile={userProfile} />
          )}
        </main>

        <Footer
          onNavigate={handleNavigateRoute}
          onOpenAccount={() => setAccountOpen(true)}
        />

        <ProductDetailModal
          perfume={selectedPerfume}
          onClose={() => setSelectedPerfume(null)}
          onAddToCart={(perfume, volume, price, qty) => {
            handleAddToCart(perfume, volume, price, qty);
            setCartOpen(true);
          }}
        />

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          storeConfig={storeConfig}
          savedProfile={userProfile}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onOrderSubmitted={handleOrderSubmitted}
        />

        <UserAccountModal
          open={accountOpen}
          user={user}
          profile={userProfile}
          orderHistory={orderHistory}
          cloudOrders={cloudOrders}
          onClose={() => setAccountOpen(false)}
          onSaveProfile={handleSaveProfile}
          onAddToCart={(perfume, volume, price) => {
            handleAddToCart(perfume, volume, price, 1);
            setAccountOpen(false);
            setCartOpen(true);
          }}
          onOpenAdminPanel={() => handleNavigateRoute('admin')}
          onRefreshAuthUser={() => setAuthRefreshTick((t) => t + 1)}
        />
      </div>
    </ErrorBoundary>
  );
}

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { CartProvider, useCart } from './context/CartContext';
import { Product, Category, Order } from './types';
import { getProducts, getCategories, subscribeToProducts } from './services/storeService';
import { subscribeToRealtimeNewOrders } from './services/notificationService';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FireworksCanvas } from './components/FireworksCanvas';
import { ProductDetailModal } from './components/ProductDetailModal';
import { OfflineIndicator } from './components/OfflineIndicator';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { AccountPage } from './pages/AccountPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPolicyPage, TermsPage, ShippingInfoPage } from './pages/PolicyPages';
import { AdminLayout } from './pages/admin/AdminLayout';

function MainApp() {
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [targetOrderId, setTargetOrderId] = useState<string | null>(null);

  const { addToCart } = useCart();
  const { currentUser, isAdmin } = useAuth();

  // Active Admin Realtime Order Notification Listener (Spark Plan)
  // When an authorized admin has an active session anywhere in the app,
  // new orders immediately trigger native push notification and audio chime
  useEffect(() => {
    if (!isAdmin || !currentUser) return;
    const unsub = subscribeToRealtimeNewOrders((newOrder) => {
      console.log('[Admin Order Alert] New order received:', newOrder.orderNumber);
    });
    return () => unsub();
  }, [isAdmin, currentUser]);

  // Load Initial Catalog & Categories
  const loadCatalog = async () => {
    try {
      const prods = await getProducts();
      setProducts(prods);
      const cats = await getCategories();
      setCategories(cats);
    } catch (e) {
      console.warn('Error loading initial store data:', e);
    }
  };

  useEffect(() => {
    loadCatalog();
    // Realtime product updates subscription
    const unsub = subscribeToProducts((updated) => {
      setProducts(updated);
    });
    return () => unsub();
  }, []);

  // Handle URL path / hash / query detection (e.g. /admin?orderId=... or #admin)
  useEffect(() => {
    const checkHashOrPath = () => {
      const path = window.location.pathname;
      const hash = window.location.hash.replace('#', '');
      const searchParams = new URLSearchParams(window.location.search);
      const orderIdParam = searchParams.get('orderId');

      if (orderIdParam) {
        setTargetOrderId(orderIdParam);
      }

      if (path === '/admin' || hash === 'admin' || orderIdParam) {
        setCurrentView('admin');
      } else if (hash) {
        setCurrentView(hash);
      }
    };

    checkHashOrPath();
    window.addEventListener('hashchange', checkHashOrPath);
    window.addEventListener('popstate', checkHashOrPath);
    return () => {
      window.removeEventListener('hashchange', checkHashOrPath);
      window.removeEventListener('popstate', checkHashOrPath);
    };
  }, []);

  // Listen for FCM Service Worker tap messages
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const handleSwMessage = (event: MessageEvent) => {
        if (event.data?.type === 'OPEN_FCM_ORDER' && event.data?.orderId) {
          setTargetOrderId(event.data.orderId);
          setCurrentView('admin');
        }
      };
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      };
    }
  }, []);

  const navigateTo = (view: string, param?: string) => {
    setCurrentView(view);
    if (param) {
      setSelectedCategorySlug(param);
    }
    // Update hash for convenient navigation & back button
    window.location.hash = view;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyNow = (product: Product, quantity: number = 1) => {
    addToCart(product, quantity);
    navigateTo('checkout');
  };

  const handleOrderSuccess = (order: Order) => {
    setConfirmedOrder(order);
    navigateTo('order-confirmation');
  };

  // If in Admin Dashboard view:
  if (currentView === 'admin') {
    return (
      <AdminLayout
        products={products}
        onRefreshProducts={loadCatalog}
        onExitAdmin={() => navigateTo('home')}
        initialOrderId={targetOrderId}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0B0A10] text-[#E6E0F0] flex flex-col selection:bg-[#F59E0B] selection:text-[#0B0A10]">
      {/* Ambient Diwali Fireworks Canvas */}
      <FireworksCanvas />

      {/* Main Header / Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={navigateTo}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Content Routing */}
      <main className="flex-1 relative z-10">
        {currentView === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            onNavigate={navigateTo}
            onOpenDetails={setActiveModalProduct}
            onBuyNow={handleBuyNow}
          />
        )}

        {currentView === 'shop' && (
          <ShopPage
            products={products}
            categories={categories}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategorySlug={selectedCategorySlug}
            onOpenDetails={setActiveModalProduct}
            onBuyNow={handleBuyNow}
          />
        )}

        {currentView === 'categories' && (
          <CategoriesPage
            categories={categories}
            products={products}
            onSelectCategory={(catId) => navigateTo('shop', catId)}
          />
        )}

        {currentView === 'cart' && <CartPage onNavigate={navigateTo} />}

        {currentView === 'checkout' && (
          <CheckoutPage
            onOrderSuccess={handleOrderSuccess}
            onNavigate={navigateTo}
          />
        )}

        {currentView === 'order-confirmation' && (
          <OrderConfirmationPage
            order={confirmedOrder}
            onNavigate={navigateTo}
          />
        )}

        {currentView === 'my-orders' && <MyOrdersPage onNavigate={navigateTo} />}

        {currentView === 'account' && <AccountPage onNavigate={navigateTo} />}

        {currentView === 'contact' && <ContactPage />}

        {currentView === 'about' && <AboutPage />}

        {currentView === 'privacy' && <PrivacyPolicyPage />}

        {currentView === 'terms' && <TermsPage />}

        {currentView === 'shipping-info' && <ShippingInfoPage />}
      </main>

      {/* Footer */}
      <Footer onNavigate={navigateTo} />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        onBuyNow={handleBuyNow}
      />

      {/* Connectivity Status Indicator */}
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <MainApp />
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

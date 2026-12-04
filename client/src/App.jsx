import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Toast } from './components/Toast.jsx';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton.jsx';
import { AdminProvider } from './context/AdminContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
const AboutPage = lazy(() => import('./pages/AboutPage.jsx').then((m) => ({ default: m.AboutPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx').then((m) => ({ default: m.AdminDashboardPage })));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx').then((m) => ({ default: m.AdminLoginPage })));
const CartPage = lazy(() => import('./pages/CartPage.jsx').then((m) => ({ default: m.CartPage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage.jsx').then((m) => ({ default: m.CatalogPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx').then((m) => ({ default: m.CheckoutPage })));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage.jsx').then((m) => ({ default: m.CollectionsPage })));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx').then((m) => ({ default: m.ContactPage })));
const HomePage = lazy(() => import('./pages/HomePage.jsx').then((m) => ({ default: m.HomePage })));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage.jsx').then((m) => ({ default: m.OrderConfirmationPage })));
const PolicyPage = lazy(() => import('./pages/PolicyPage.jsx').then((m) => ({ default: m.PolicyPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx').then((m) => ({ default: m.ProductDetailPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8EF] text-[#26180F]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloatingButton />
    </div>
  );
}

export function App() {
  return (
    <AdminProvider>
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense
            fallback={
              <div className="min-h-[40vh] bg-[#FFF8EF]" aria-label="Loading page" />
            }
          >
            <Routes>
            {/* Storefront Pages */}
            <Route element={<StorefrontLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/sarees" element={<CatalogPage mode="all" />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/new-arrivals" element={<CatalogPage mode="new-arrivals" />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
              <Route path="/policies/privacy" element={<PolicyPage type="privacy" />} />
              <Route path="/policies/shipping" element={<PolicyPage type="shipping" />} />
              <Route path="/policies/terms" element={<PolicyPage type="terms" />} />
              <Route path="/policies/returns" element={<PolicyPage type="returns" />} />
            </Route>

            {/* Separate Admin Portal */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <Toast />
        </BrowserRouter>
      </StoreProvider>
    </AdminProvider>
  );
}

export default App;

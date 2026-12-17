import { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import AdminRoute from "./routes/AdminRoute";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import lazyWithRetry from "./utils/lazyWithRetry";
import PublicLayout from "./components/public/PublicLayout";
import MaintenancePage from "./components/public/MaintenancePage";
import Catalog from "./pages/public/Catalog";
import ProductPublicDetail from "./pages/public/ProductPublicDetail";

// Cambiar a `false` cuando la tienda esté lista para todo el público
const MODO_MANTENIMIENTO = true;
const PREVIEW_STORAGE_KEY = "casakarem_preview";

function hasPreviewAccess() {
  try {
    const params = new URLSearchParams(window.location.search);
    const previewParam = params.get("preview");

    if (previewParam === "karem") {
      localStorage.setItem(PREVIEW_STORAGE_KEY, "true");
      return true;
    }

    if (previewParam === "off") {
      localStorage.removeItem(PREVIEW_STORAGE_KEY);
      return false;
    }

    return localStorage.getItem(PREVIEW_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

const AdminLayout = lazyWithRetry(() => import("./components/layout/AdminLayout"));
const Login = lazyWithRetry(() => import("./pages/auth/Login"));
const Register = lazyWithRetry(() => import("./pages/auth/Register"));
const Dashboard = lazyWithRetry(() => import("./pages/admin/Dashboard"));
const Products = lazyWithRetry(() => import("./pages/admin/Products"));
const ProductDetail = lazyWithRetry(() => import("./pages/admin/ProductDetail"));
const Categories = lazyWithRetry(() => import("./pages/admin/Categories"));

const Clients = lazyWithRetry(() => import("./pages/admin/Clients"));
const ClientDetail = lazyWithRetry(() => import("./pages/admin/ClientDetail"));
const Pedidos = lazyWithRetry(() => import("./pages/admin/Pedidos"));
const CurrencySettings = lazyWithRetry(() => import("./pages/admin/CurrencySettings"));
const ScheduleSettings = lazyWithRetry(() => import("./pages/admin/ScheduleSettings"));
const BannersAdmin = lazyWithRetry(() => import("./pages/admin/Banners"));
const CartPublic = lazyWithRetry(() => import("./pages/public/CartPublic"));
const Wishlist = lazyWithRetry(() => import("./pages/public/Wishlist"));
const Store = lazyWithRetry(() => import("./pages/public/Store"));
const BrandsPublic = lazyWithRetry(() => import("./pages/public/Brands"));
const BrandsAdmin = lazyWithRetry(() => import("./pages/admin/Brands"));
const NotFound = lazyWithRetry(() => import("./pages/public/NotFound"));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

function App() {
  if (MODO_MANTENIMIENTO && !hasPreviewAccess()) {
    return (
      <ErrorBoundary>
        <MaintenancePage />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <CurrencyProvider>
            <WishlistProvider>
              <CartProvider>
              <Toaster position="top-right" />
              <Suspense fallback={<PageLoader />}>
            <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/catalogo" replace />} />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="productos" element={<Products />} />
              <Route path="productos/:id" element={<ProductDetail />} />
              <Route path="categorias" element={<Categories />} />
              <Route path="ventas" element={<Navigate to="/admin/pedidos" replace />} />
              <Route path="historial" element={<Navigate to="/admin/pedidos" replace />} />
              <Route path="clientes" element={<Clients />} />
              <Route path="clientes/:id" element={<ClientDetail />} />
              <Route path="pedidos" element={<Pedidos />} />
              <Route path="marcas" element={<BrandsAdmin />} />
              <Route path="banners" element={<BannersAdmin />} />
              <Route path="cotizaciones" element={<CurrencySettings />} />
              <Route path="horarios" element={<ScheduleSettings />} />
            </Route>

            <Route path="/catalogo" element={<PublicLayout />}>
              <Route index element={<Catalog />} />
              <Route path="carrito" element={<CartPublic />} />
              <Route path="favoritos" element={<Wishlist />} />
              <Route path=":id" element={<ProductPublicDetail />} />
            </Route>

            <Route path="/local" element={<PublicLayout />}>
              <Route index element={<Store />} />
            </Route>

            <Route path="/marcas" element={<PublicLayout />}>
              <Route index element={<BrandsPublic />} />
            </Route>

            <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/dashboard/*" element={<Navigate to="/admin/dashboard" replace />} />

            {/* Página 404 para cualquier ruta inexistente */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
            </Suspense>
              </CartProvider>
            </WishlistProvider>
          </CurrencyProvider>
        </AuthProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;

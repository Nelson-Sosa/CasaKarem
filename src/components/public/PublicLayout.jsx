import { Outlet, Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { User, LogOut, ShoppingCart, Heart, Search, LayoutDashboard, Tag, MapPin, Truck, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect, Suspense } from "react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useCategories } from "../../hooks/useCategories";
import WhatsappFloat from "./WhatsappFloat";
import CategoryNavigation from "./catalog/CategoryNavigation";
import MobileMenuDrawer from "./catalog/MobileMenuDrawer";
import BrandLogo from "../ui/BrandLogo";
import CurrencySelector from "./CurrencySelector";
import { BrazilFlag, ParaguayFlag, ArgentinaFlag, USFlag } from "../ui/CountryFlags";
import Footer from "./Footer";
import QuoteRequestModal from "./QuoteRequestModal";

/* ── Iconos SVG oficiales para Topbar ─────────────────────────────────── */

/** Facebook – logo oficial relleno */
const FacebookIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

/** Instagram – logo oficial relleno */
const InstagramIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
);

/** TikTok – logo oficial */
const TikTokIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.14 8.14 0 0 0 4.77 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/>
  </svg>
);

export default function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, logout } = useAuth();
  const { currency, setCurrency, rates } = useCurrency();
  const { categories, categoriesGrouped } = useCategories();

  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const userMenuRef = useRef(null);

  const isWishlistRoute = location.pathname.includes("/favoritos");
  const isCartRoute = location.pathname.includes("/carrito");
  // Determinar si estamos en la ruta exacta del catálogo para marcar la categoría seleccionada
  const isCatalogRoot = location.pathname === "/catalogo" || location.pathname === "/catalogo/";
  const currentCategory = isCatalogRoot ? (searchParams.get("category") || "all") : null;

  // Cerrar menú de usuario al hacer click fuera
  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    }
    if (isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isUserMenuOpen]);

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logout();
    navigate("/catalogo");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/catalogo?q=${encodeURIComponent(searchValue.trim())}`);
    } else {
      navigate(`/catalogo`);
    }
  };

  // Sincronizar input de búsqueda con la URL
  useEffect(() => {
    setSearchValue(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSelectCategory = (cat) => {
    if (cat === "all") {
      setSearchValue("");
      navigate("/catalogo");
    } else {
      navigate(`/catalogo?category=${encodeURIComponent(cat)}`);
    }
  };

  // Solo categorías principales para la navegación (sin parentId)
  const parentCategoryNames = categoriesGrouped.map(c => c.name).sort();

  // Para el drawer móvil pasamos el árbol completo
  const categoriesTree = categoriesGrouped;

  // Obtener la inicial del usuario para el avatar
  const userInitial = user?.displayName
    ? user.displayName.charAt(0).toUpperCase()
    : user?.email
      ? user.email.charAt(0).toUpperCase()
      : "U";

  return (
    <div className="min-h-screen bg-background-secondary w-full max-w-full overflow-x-clip">
      
      {/* ============================================================================ */}
      {/* TOPBAR - Barra de anuncios superior (solo Desktop/Notebook)                */}
      {/* ============================================================================ */}
      <div className="hidden lg:block bg-[#E30613] text-white">
        <div className="max-w-[1600px] mx-auto px-8 py-2 flex items-center justify-start gap-6">
          
          {/* Mensaje de envíos - Izquierda */}
          <div className="flex items-center gap-2 text-sm font-medium">
            <Truck className="h-4 w-4" />
            <span>Envíos a todo Paraguay</span>
            <ParaguayFlag className="h-3 w-5 rounded-sm ring-1 ring-white/20" />
          </div>

          {/* Botones CTA - Centro-izquierda */}
          <div className="flex items-center gap-2">
            {/* Ofertas */}
            <button
              onClick={() => {
                const isCatalogPage = location.pathname === "/catalogo" || location.pathname === "/catalogo/";
                
                if (isCatalogPage) {
                  // Ya estamos en catálogo, solo hacer scroll
                  const ofertasSection = document.getElementById("ofertas");
                  if (ofertasSection) {
                    ofertasSection.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                } else {
                  // Navegar al catálogo y luego hacer scroll
                  navigate("/catalogo");
                  setTimeout(() => {
                    const ofertasSection = document.getElementById("ofertas");
                    if (ofertasSection) {
                      ofertasSection.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }, 150);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all active:scale-95 cursor-pointer"
            >
              <Tag className="h-4 w-4" />
              <span>Ofertas</span>
            </button>

            {/* Marcas */}
            <button
              onClick={() => navigate("/marcas")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all active:scale-95 cursor-pointer"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
              <span>Marcas</span>
            </button>

            {/* Presupuesto */}
            <button
              onClick={() => setIsQuoteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all active:scale-95"
            >
              <FileText className="h-4 w-4" />
              <span>Presupuesto</span>
            </button>

            {/* Local */}
            <button
              onClick={() => navigate("/local")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all active:scale-95 cursor-pointer"
            >
              <MapPin className="h-4 w-4" />
              <span>Local</span>
            </button>
          </div>

          {/* Redes sociales - Derecha absoluta */}
          <div className="ml-auto flex items-center gap-2">
            {/* Facebook */}
            <a
              href="https://www.facebook.com/casakaremsrl?mibextid=wwXIfr&rdid=plIShMkTr1uLOelm&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1GxMUZMXzx%2F%3Fmibextid%3DwwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20 hover:scale-110 active:scale-95"
              aria-label="Seguinos en Facebook"
            >
              <FacebookIcon size={14} />
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/casakaremsrl?dmpr=enF2dWY3bjI1cXZ5&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20 hover:scale-110 active:scale-95"
              aria-label="Seguinos en Instagram"
            >
              <InstagramIcon size={14} />
            </a>

            {/* TikTok */}
            <a
              href="https://www.tiktok.com/@casa.karemsrl1?_r=1&_t=ZS-9BW2ANKrSIE"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20 hover:scale-110 active:scale-95"
              aria-label="Seguinos en TikTok"
            >
              <TikTokIcon size={14} />
            </a>
          </div>

        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-white shadow-sm backdrop-blur-md w-full">
        <div className="relative mx-auto flex h-16 md:h-20 max-w-[1600px] items-center justify-between px-2 sm:px-3 md:px-6 lg:px-8 w-full">

          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4 min-w-0">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="lg:hidden flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-gray-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-menu"><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" /></svg>
            </button>
            <BrandLogo goldText />
          </div>

          {/* Buscador central prominente (solo Desktop) */}
          <div className="hidden lg:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearchSubmit} className="relative flex w-full items-stretch overflow-hidden rounded-lg border-2 border-[#E30613] bg-white shadow-sm transition-all focus-within:shadow-md focus-within:border-[#c70510]">
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#B88B35]" strokeWidth={2} />
                <input
                  type="text"
                  placeholder="¿Qué producto buscás?"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="w-full bg-white py-2.5 pl-11 pr-3 text-[15px] text-gray-800 placeholder-[#B88B35] placeholder:font-medium placeholder:italic outline-none"
                />
              </div>
              <button
                type="submit"
                aria-label="Buscar"
                className="flex items-center justify-center bg-[#E30613] px-5 text-white transition-colors hover:bg-[#c70510] shrink-0 cursor-pointer"
              >
                <Search className="h-[18px] w-[18px] text-white" strokeWidth={2.5} />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden lg:block">
              <CurrencySelector />
            </div>

            {/* Botón de Ubicación (solo Desktop) */}
            <button
              type="button"
              onClick={() => window.open('https://maps.app.goo.gl/3um24Kn7n49CH5bbA', '_blank', 'noopener,noreferrer')}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors cursor-pointer"
              aria-label="Ver ubicación en Google Maps"
            >
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">Ubicación</span>
            </button>

            <Link
              to="/catalogo/favoritos"
              className={`relative flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${isWishlistRoute ? 'bg-red-50 text-danger ring-1 ring-danger/20' : 'bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-danger'}`}
            >
              <Heart className={`h-4 w-4 ${isWishlistRoute ? 'fill-danger/20' : ''}`} />
              <AnimatePresence>
                {wishlistCount > 0 && (
                  <motion.span
                    key={wishlistCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white shadow-sm ring-2 ring-white"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <Link
              to="/catalogo/carrito"
              className={`relative flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${isCartRoute ? 'bg-red-50 text-[#E30613] ring-1 ring-[#E30613]/20' : 'bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-[#E30613]'}`}
            >
              <ShoppingCart className="h-4 w-4" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#E30613] text-[10px] font-bold text-white shadow-sm ring-2 ring-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {user ? (
              <div className="relative flex items-center gap-2" ref={userMenuRef}>
                {/* Avatar con menú desplegable en móvil, botones visibles en desktop */}
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex h-8 w-8 md:hidden shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-sm"
                >
                  {userInitial}
                </button>

                {/* Desktop: avatar + botones visibles */}
                <div className="hidden md:flex items-center gap-2">
                  <div className="flex h-9 w-9 lg:h-10 lg:w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-sm">
                    {userInitial}
                  </div>
                  {user.role === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-gray-600 shadow-sm transition-all hover:border-primary hover:text-primary hover:shadow-md"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span className="hidden lg:inline">Panel</span>
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white px-3 lg:px-4 py-2 text-sm font-medium text-gray-600 shadow-sm transition-all hover:border-danger hover:text-danger hover:shadow-md"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden lg:inline">Cerrar</span>
                  </button>
                </div>

                {/* Menú desplegable móvil */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-10 z-50 w-56 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-border md:hidden">
                    <div className="p-2">
                      {user.role === "admin" && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-primary-light hover:text-primary"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Panel de administración
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-danger transition-colors hover:bg-danger/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" strokeWidth={1.8} />
                <span className="hidden sm:inline">Cuenta</span>
              </Link>
            )}
          </div>
        </div>

        {/* Buscador móvil (solo visible en pantallas pequeñas) */}
        <div className="mx-auto px-2 sm:px-3 md:px-6 pb-3 lg:hidden w-full max-w-full">
          <form onSubmit={handleSearchSubmit} className="relative flex w-full items-stretch overflow-hidden rounded-lg border-2 border-[#E30613] bg-white shadow-sm">
            <div className="relative flex flex-1 min-w-0 items-center">
              <Search className="pointer-events-none absolute left-3.5 h-[17px] w-[17px] text-[#B88B35]" strokeWidth={2} />
              <input
                type="text"
                placeholder="¿Qué producto buscás?"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full min-w-0 bg-white py-2 pl-10 pr-3 text-[14px] text-gray-800 placeholder-[#B88B35] placeholder:font-medium placeholder:italic outline-none"
              />
            </div>
            <button
              type="submit"
              aria-label="Buscar"
              className="flex items-center justify-center bg-[#E30613] px-3.5 text-white transition-colors hover:bg-[#c70510] shrink-0 cursor-pointer"
            >
              <Search className="h-[17px] w-[17px] text-white" strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </header>

      {/* Navegación de Categorías Horizontal */}
      <CategoryNavigation
        categoriesGrouped={categoriesTree}
        selectedCategory={currentCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* Franja informativa debajo del nav de categorías */}
      <div className="w-full bg-[#F8F9FA] border-b border-[#E5E7EB] px-2 sm:px-3 py-2 text-center">
        <div className="mx-auto flex max-w-[1600px] flex-col md:flex-row items-center justify-center gap-1.5 md:gap-3">
          {/* Texto principal */}
          <p className="flex items-center gap-1.5 text-sm sm:text-base font-semibold tracking-wide text-[#B88B35]">
            <Tag className="h-3.5 w-3.5 shrink-0 text-[#E30613]" strokeWidth={2.2} />
            <span>Precios válidos exclusivamente para la tienda online</span>
          </p>
          {/* Separador solo en desktop */}
          <span className="hidden md:block text-[#D1D5DB] font-light select-none">|</span>
          {/* Cotizaciones del día integradas en las cápsulas */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-nowrap sm:flex-wrap justify-center max-w-full overflow-x-auto hide-scrollbar">
            <span className="hidden sm:inline text-xs text-[#6B7280] font-medium shrink-0">
              Cotización:
            </span>
            {(() => {
              const brlVal = Number(rates?.BRL || 0).toLocaleString("es-PY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              });
              const pygVal = Math.round(Number(rates?.USD || 0)).toLocaleString("es-PY");
              const arsVal = Math.round(Number(rates?.ARS || 0)).toLocaleString("es-PY");

              const items = [
                {
                  code: "USD",
                  Flag: USFlag,
                  mobileLabel: "1 USD",
                  desktopLabel: "1 USD",
                  title: "Dólar estadounidense (moneda base)",
                },
                {
                  code: "PYG",
                  Flag: ParaguayFlag,
                  mobileLabel: pygVal,
                  desktopLabel: `₲ ${pygVal}`,
                  title: `Guaraní paraguayo (1 USD = Gs. ${pygVal})`,
                },
                {
                  code: "BRL",
                  Flag: BrazilFlag,
                  mobileLabel: brlVal,
                  desktopLabel: `R$ ${brlVal}`,
                  title: `Real brasileño (1 USD = R$ ${brlVal})`,
                },
                {
                  code: "ARS",
                  Flag: ArgentinaFlag,
                  mobileLabel: arsVal,
                  desktopLabel: `ARS ${arsVal}`,
                  title: `Peso argentino (1 USD = ARS ${arsVal})`,
                },
              ];

              return items.map(({ code, Flag, mobileLabel, desktopLabel, title }, idx) => {
                const isSelected = currency === code;
                return (
                  <div key={code} className="inline-flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <button
                      type="button"
                      title={title}
                      onClick={() => setCurrency(code)}
                      aria-pressed={isSelected}
                      className={`inline-flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-full border px-1.5 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold select-none shadow-sm transition-colors cursor-pointer lg:cursor-default ${
                        isSelected
                          ? "border-[#E30613] bg-red-50 text-[#E30613] ring-1 ring-[#E30613]/25 lg:border-[#E5E7EB] lg:bg-white lg:text-[#1F2937] lg:ring-0"
                          : "bg-white border-[#E5E7EB] text-[#1F2937] max-lg:hover:border-gray-300"
                      }`}
                    >
                      <Flag className="h-[9px] w-[13.5px] sm:h-[12px] sm:w-[18px] rounded-[2px] ring-1 ring-black/15" />
                      <span className="sm:hidden">{mobileLabel}</span>
                      <span className="hidden sm:inline">{desktopLabel}</span>
                    </button>
                    {idx === 0 && (
                      <span className="text-[11px] sm:text-xs font-semibold text-[#6B7280] select-none">
                        =
                      </span>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1600px] px-3 sm:px-4 pt-4 pb-6 sm:px-6 lg:px-8 lg:pt-5 lg:pb-8 w-full max-w-full overflow-x-clip">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <WhatsappFloat />

      <Footer onOpenQuoteModal={() => setIsQuoteModalOpen(true)} />

      {/* Modal de Presupuesto Mayorista */}
      <QuoteRequestModal 
        isOpen={isQuoteModalOpen} 
        onClose={() => setIsQuoteModalOpen(false)} 
      />

      <MobileMenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        categoriesGrouped={categoriesTree}
        selectedCategory={currentCategory}
        onSelectCategory={handleSelectCategory}
      />
    </div>
  );
}

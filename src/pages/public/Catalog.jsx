import { useState, useEffect, useMemo, useRef } from "react";
import { SlidersHorizontal, X, Package, ArrowUpDown, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { subscribeToActiveProducts } from "../../services/publicProductService";
import { getCategoriesGrouped } from "../../services/categoryService";
import { getWhatsappNumber } from "../../services/settingsService";
import { useCurrency } from "../../context/CurrencyContext";
import ProductCard from "../../components/public/ProductCard";
import ProductQuickView from "../../components/public/ProductQuickView";
import BottomSheet from "../../components/ui/BottomSheet";
import PublicCatalogLayout from "../../components/public/catalog/PublicCatalogLayout";
import FeaturedProducts from "../../components/public/catalog/FeaturedProducts";
import FeaturedOffers from "../../components/public/catalog/FeaturedOffers";
import BestSellers from "../../components/public/catalog/BestSellers";
import SubcategoryCarouselsSection from "../../components/public/catalog/SubcategoryCarouselsSection";
import FilterSidebar from "../../components/public/catalog/filters/FilterSidebar";

const SORT_OPTIONS = [
  { value: "newest", label: "Más recientes", field: "createdAt", direction: "desc" },
  { value: "price-asc", label: "Menor precio", field: "salePrice", direction: "asc" },
  { value: "price-desc", label: "Mayor precio", field: "salePrice", direction: "desc" },
  { value: "name", label: "Nombre A-Z", field: "name", direction: "asc" },
];

const PRODUCTS_PER_PAGE = 20;

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toPYG, currency } = useCurrency();
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesGrouped, setCategoriesGrouped] = useState([]);
  const [loading, setLoading] = useState(true);
  const [whatsappPhone, setWhatsappPhone] = useState(
    (import.meta.env.VITE_WHATSAPP_NUMBER || "595987158146").replace(/\D/g, "")
  );

  useEffect(() => {
    getWhatsappNumber()
      .then((num) => {
        if (num) setWhatsappPhone(num.replace(/\D/g, ""));
      })
      .catch(() => {});
  }, []);

  // Estados locales sincronizados con la URL
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // ✅ NUEVO: Estados para filtros avanzados (solo PERFUMES)
  const [advancedFilters, setAdvancedFilters] = useState({
    priceMin: undefined,
    priceMax: undefined,
    brands: [],
    types: [],
    sizes: []
  });
  const [showFilterSidebar, setShowFilterSidebar] = useState(false);

  // Referencias para evitar scroll en el montaje inicial
  const prevSearch = useRef(searchParams.get("q") || "");
  const prevCategory = useRef(searchParams.get("category") || "all");
  const isInitialMount = useRef(true);

  // Efecto para el auto-scroll hacia los resultados
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const currentSearch = searchParams.get("q") || "";
    const currentCategory = searchParams.get("category") || "all";
    
    // Solo scrollear si cambió la búsqueda o categoría
    if (prevSearch.current !== currentSearch || prevCategory.current !== currentCategory) {
      prevSearch.current = currentSearch;
      prevCategory.current = currentCategory;
      
      setTimeout(() => {
        const subcatSection =
          !currentSearch && currentCategory !== "all"
            ? document.getElementById("exploracion-subcategorias")
            : null;
        const targetSection =
          subcatSection || document.getElementById("todos-los-productos");
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 150);
    }
  }, [searchParams]);

  // Sincronizar URL hacia el estado local
  useEffect(() => {
    setSearch(searchParams.get("q") || "");
    setSelectedCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  // Actualizar URL cuando cambia la categoría desde la sidebar
  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1); // Reset a página 1 al cambiar categoría
    
    // ✅ NUEVO: Limpiar filtros avanzados al cambiar de categoría
    setAdvancedFilters({
      priceMin: undefined,
      priceMax: undefined,
      brands: [],
      types: [],
      sizes: []
    });
    
    if (cat === "all") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", cat);
    }
    setSearchParams(searchParams);
  };

  // ✅ Suscripción en tiempo real a productos activos
  useEffect(() => {
    setLoading(true);
    
    const unsubscribe = subscribeToActiveProducts(
      (products) => {
        setAllProducts(products);
        
        // Extraer categorías únicas
        const cats = [...new Set(products.map(p => p.categoryName).filter(Boolean))];
        setCategories(cats.sort());
        
        setLoading(false);
      },
      (error) => {
        console.error("Error al cargar productos en tiempo real:", error);
        setLoading(false);
      }
    );

    // Cleanup: desuscribirse cuando el componente se desmonte
    return () => unsubscribe();
  }, []);

  // ✅ Cargar categorías agrupadas (con subcategorías)
  useEffect(() => {
    getCategoriesGrouped()
      .then((grouped) => setCategoriesGrouped(grouped))
      .catch((error) => console.error("Error al cargar categorías agrupadas:", error));
  }, []);

  // Filtrar y ordenar productos localmente
  const filtered = useMemo(() => {
    let result = [...allProducts];

    const q = search.trim().toLowerCase();

    // Filtrar por categoría (case-insensitive para mayor compatibilidad)
    if (selectedCategory !== "all") {
      result = result.filter(
        (p) =>
          p.subcategoryName?.toLowerCase() === selectedCategory.toLowerCase() ||
          p.categoryName?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filtrar por búsqueda
    if (q) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
          (p.subcategoryName && p.subcategoryName.toLowerCase().includes(q))
      );
    }

    // ✅ NUEVO: Aplicar filtros avanzados (solo para PERFUMES)
    const isPerfumesCategory = selectedCategory.toLowerCase() === 'perfumes' || 
                               result.some(p => p.categoryName?.toLowerCase() === 'perfumes');
    
    if (isPerfumesCategory) {
      // Filtro de rango de precio
      if (advancedFilters.priceMin !== undefined || advancedFilters.priceMax !== undefined) {
        result = result.filter(product => {
          const price = toPYG(product.salePrice, product.priceCurrency);
          const min = advancedFilters.priceMin !== undefined ? toPYG(advancedFilters.priceMin, currency) : 0;
          const max = advancedFilters.priceMax !== undefined ? toPYG(advancedFilters.priceMax, currency) : Infinity;
          
          return price >= min && price <= max;
        });
      }

      // Filtro por marcas
      if (advancedFilters.brands && advancedFilters.brands.length > 0) {
        result = result.filter(product => {
          // Buscar marca en especificaciones
          let productBrand = 'Sin marca';
          
          if (product.specifications && Array.isArray(product.specifications)) {
            const brandSpec = product.specifications.find(
              spec => spec.name && spec.name.toLowerCase() === 'marca'
            );
            
            if (brandSpec && brandSpec.value && brandSpec.value.trim()) {
              productBrand = brandSpec.value.trim();
            }
          }
          
          // Fallback a product.brand si existe
          if (productBrand === 'Sin marca' && product.brand) {
            productBrand = product.brand;
          }
          
          return advancedFilters.brands.includes(productBrand);
        });
      }

      // Filtro por tipos (subcategorías)
      if (advancedFilters.types && advancedFilters.types.length > 0) {
        result = result.filter(product => 
          advancedFilters.types.includes(product.subcategoryName || 'Sin clasificar')
        );
      }

      // Filtro por tamaños
      if (advancedFilters.sizes && advancedFilters.sizes.length > 0) {
        result = result.filter(product => {
          // Buscar tamaño en especificaciones
          if (product.specifications && Array.isArray(product.specifications)) {
            const sizeSpec = product.specifications.find(
              spec => spec.name && spec.name.toLowerCase() === 'tamaño'
            );
            
            if (sizeSpec && sizeSpec.value && sizeSpec.value.trim()) {
              return advancedFilters.sizes.includes(sizeSpec.value.trim());
            }
          }
          
          return false; // Si no tiene tamaño en especificaciones, no pasa el filtro
        });
      }
    }

    // Ordenar según la opción seleccionada
    const sortOption = SORT_OPTIONS.find(opt => opt.value === sort) || SORT_OPTIONS[0];
    
    result.sort((a, b) => {
      const field = sortOption.field;
      const direction = sortOption.direction;
      
      let aValue = a[field];
      let bValue = b[field];
      
      // Manejar campos especiales
      if (field === "salePrice") {
        // Normalizar a PYG para ordenar correctamente productos en USD y PYG
        aValue = toPYG(a.salePrice, a.priceCurrency);
        bValue = toPYG(b.salePrice, b.priceCurrency);
      } else if (field === "createdAt") {
        // Convertir timestamps de Firestore a milisegundos (con fallback a Date.now() para productos recién creados)
        aValue = aValue?.toMillis ? aValue.toMillis() : (aValue?.seconds ? aValue.seconds * 1000 : Date.now());
        bValue = bValue?.toMillis ? bValue.toMillis() : (bValue?.seconds ? bValue.seconds * 1000 : Date.now());
      } else if (field === "name") {
        // Comparación alfabética case-insensitive
        aValue = (aValue || "").toLowerCase();
        bValue = (bValue || "").toLowerCase();
      }
      
      // Comparación
      if (aValue < bValue) return direction === "asc" ? -1 : 1;
      if (aValue > bValue) return direction === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [allProducts, search, selectedCategory, sort, toPYG, advancedFilters, currency]);

  // ✅ Detectar si la categoría seleccionada es una categoría padre con subcategorías
  const selectedCategoryData = useMemo(() => {
    if (selectedCategory === "all") return null;
    
    // Buscar si es categoría principal con subcategorías
    const parentCat = categoriesGrouped.find(c => c.name === selectedCategory);
    if (parentCat && parentCat.subcategories && parentCat.subcategories.length > 0) {
      return {
        type: 'parent',
        name: selectedCategory,
        subcategories: parentCat.subcategories,
        hasChildren: true
      };
    }
    
    // Es subcategoría o categoría sin hijos
    return {
      type: 'single',
      name: selectedCategory,
      hasChildren: false
    };
  }, [selectedCategory, categoriesGrouped]);

  // ✅ Preparar productos por subcategoría (máximo 15 por carrusel)
  const subcategoryProducts = useMemo(() => {
    if (!selectedCategoryData?.hasChildren) return {};
    
    const result = {};
    selectedCategoryData.subcategories.forEach(subcat => {
      const products = allProducts.filter(p => p.subcategoryName === subcat.name);
      const totalCount = products.length;
      
      // Guardar máximo 15 para el carrusel
      result[subcat.name] = products.slice(0, 15);
      // Guardar el total para mostrar en el contador
      result[`${subcat.name}_total`] = totalCount;
    });
    
    return result;
  }, [selectedCategoryData, allProducts]);

  // Reset página cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, sort, advancedFilters]);

  // Calcular paginación
  const totalPages = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const displayProducts = filtered.slice(startIndex, endIndex);
  const displayTotal = filtered.length;

  // Generar números de página para mostrar
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5; // Máximo de números de página visibles
    
    if (totalPages <= maxPagesToShow) {
      // Si hay pocas páginas, mostrar todas
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Lógica para mostrar páginas con elipsis
      if (currentPage <= 3) {
        // Inicio: 1 2 3 4 ... último
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Final: 1 ... antepenúltimo penúltimo último
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        // Medio: 1 ... actual-1 actual actual+1 ... último
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    
    return pages;
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    
    // Scroll suave al inicio del grid de productos (no a subcategorías)
    setTimeout(() => {
      const catalogSection = document.getElementById("todos-los-productos");
      if (catalogSection) {
        catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };
  const hasActiveFilters = search.trim() !== "" || selectedCategory !== "all";

  // ✅ NUEVO: Detectar si estamos en categoría PERFUMES para mostrar filtros avanzados
  const showAdvancedFilters = selectedCategory.toLowerCase() === 'perfumes';

  const quickviewId = searchParams.get("quickview");
  const quickviewProduct = useMemo(() => {
    if (!quickviewId) return null;
    return allProducts.find(p => p.id === quickviewId) || null;
  }, [quickviewId, allProducts]);

  return (
    <div className="space-y-8 bg-white sm:space-y-10">
      
      {/* Sección Hero: Banner Principal */}
      <PublicCatalogLayout />

      {/* Carrusel de Productos Destacados (Oculto temporalmente) */}
      {/* <FeaturedProducts products={products} loading={loading} /> */}

      {/* 1. Ofertas Destacadas y 2. Productos Más Vendidos - Solo visibles sin filtros activos */}
      {!loading && !hasActiveFilters && allProducts.length > 0 && (
        <>
          <FeaturedOffers products={allProducts} />
          <BestSellers products={allProducts} />
        </>
      )}

      {/* Catálogo Completo */}
      <div id="catalogo-completo" className="scroll-mt-32 space-y-4 bg-white sm:space-y-6">
        
        {/* ✅ NUEVO: Carruseles de Subcategorías (solo cuando es categoría padre) */}
        {!loading && selectedCategoryData?.hasChildren && (
          <SubcategoryCarouselsSection
            categoryName={selectedCategory}
            subcategories={selectedCategoryData.subcategories}
            productsBySubcategory={subcategoryProducts}
            onViewAll={handleSelectCategory}
          />
        )}
        
        {/* Layout con Sidebar de Filtros (solo para PERFUMES en desktop) */}
        <div className={`${showAdvancedFilters ? 'lg:flex lg:gap-6' : ''}`}>
          
          {/* ✅ NUEVO: Sidebar de Filtros (Desktop - Solo PERFUMES) */}
          {showAdvancedFilters && (
            <div className="hidden lg:block">
              <FilterSidebar
                isOpen={true}
                onClose={() => {}}
                currency={currency}
                products={allProducts.filter(p => 
                  selectedCategory === 'all' ? 
                    p.categoryName?.toLowerCase() === 'perfumes' : 
                    (p.categoryName?.toLowerCase() === selectedCategory.toLowerCase() || 
                     p.subcategoryName?.toLowerCase() === selectedCategory.toLowerCase())
                )}
                filters={advancedFilters}
                onFiltersChange={setAdvancedFilters}
                isMobile={false}
              />
            </div>
          )}

          {/* Contenedor principal del catálogo */}
          <div className="flex-1 space-y-4 sm:space-y-6">
        
        {/* ✅ ID para scroll automático - Ir directamente a grid de productos */}
        <div id="todos-los-productos" className="scroll-mt-24" />
        
        {/* Cabecera Boutique Minimalista */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-4 border-b border-gray-100">
          
          {/* Lado izquierdo: Barrita dorada + Título + Píldora + Subtítulo */}
          <div className="flex items-start gap-3">
            {/* Barrita vertical dorada */}
            <div className="h-8 w-1 shrink-0 bg-gradient-to-b from-[#B88B35] to-[#8A641E] rounded-full mt-0.5" />
            
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
                  {selectedCategory === "all" 
                    ? "Catálogo de productos" 
                    : `Todos los ${selectedCategory}`}
                </h2>
                
                {/* Indicador exacto: Punto verde + número en negrita + productos */}
                {displayTotal > 0 && (
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm select-none">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-bold text-gray-900">{displayTotal}</span>
                    <span className="font-normal text-gray-500">{displayTotal === 1 ? "producto" : "productos"}</span>
                  </div>
                )}
              </div>
              
              <p className="mt-1 text-xs sm:text-sm text-gray-500 font-normal">
                {selectedCategory === "all"
                  ? "Explorá todos nuestros productos disponibles"
                  : `Encontrá los mejores productos de ${selectedCategory}`}
              </p>
            </div>
          </div>

          {/* Lado derecho: Botón mobile Filtros / Selector desktop Ordenar por */}
          <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
            {/* Mobile: botón filtros avanzados (solo PERFUMES) */}
            {showAdvancedFilters && (
              <button
                onClick={() => setShowFilterSidebar(true)}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#E30613] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#c00510] active:scale-95 lg:hidden"
              >
                <SlidersHorizontal className="h-5 w-5" />
                <span>Filtros</span>
                {(advancedFilters.brands?.length > 0 || 
                  advancedFilters.types?.length > 0 ||
                  advancedFilters.sizes?.length > 0 ||
                  advancedFilters.priceMin !== undefined || 
                  advancedFilters.priceMax !== undefined) && (
                  <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-[#E30613]">
                    {(advancedFilters.priceMin !== undefined || advancedFilters.priceMax !== undefined ? 1 : 0) +
                     (advancedFilters.brands?.length || 0) +
                     (advancedFilters.types?.length || 0) +
                     (advancedFilters.sizes?.length || 0)}
                  </span>
                )}
              </button>
            )}
            
            {/* Mobile: botón ordenar */}
            <button
              onClick={() => setShowFilters(true)}
              className={`flex items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-xs ring-1 ring-border transition-all hover:border-[#B88B35]/50 hover:bg-[#FCF9F2]/50 hover:text-gray-900 ${showAdvancedFilters ? '' : 'lg:hidden'}`}
            >
              <ArrowUpDown className="h-4 w-4 text-[#8F6820]" />
              <span>Ordenar</span>
            </button>

            {/* Desktop: selector Ordenar por con ícono elegante */}
            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Ordenar por:
              </span>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#8F6820]">
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </div>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white py-2 pl-8 pr-8 text-sm font-medium text-gray-700 shadow-xs outline-none transition-all hover:border-[#B88B35]/60 hover:bg-[#FCF9F2]/30 focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/15 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sheet para Filtros y Orden (Mobile) */}
        <BottomSheet 
          isOpen={showFilters} 
          onClose={() => setShowFilters(false)}
          title="Filtros y Orden"
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-800">Ordenar por</h3>
              <div className="flex flex-col gap-2">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setSort(opt.value);
                      setShowFilters(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                      sort === opt.value
                        ? "bg-primary-light text-primary ring-1 ring-primary/30"
                        : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {opt.label}
                    {sort === opt.value && <div className="h-2 w-2 rounded-full bg-primary" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </BottomSheet>

        {/* Loading Skeletons */}
        {loading && (
          <div className={`grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 ${
            showAdvancedFilters 
              ? 'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' 
              : 'lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
          }`}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-border">
                <div className="aspect-square animate-pulse bg-gray-100" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                  <div className="mt-4 h-9 w-full animate-pulse rounded-xl bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && displayProducts.length === 0 && (() => {
          const hasActiveFilter = Boolean(search || selectedCategory !== "all");
          const trimmedSearch = search.trim();
          const whatsappMessage = trimmedSearch
            ? `Hola Casa Karem, estoy buscando el producto "${trimmedSearch}"${
                selectedCategory !== "all" ? ` (categoría: ${selectedCategory})` : ""
              }. ¿Tienen disponibilidad o pueden conseguirlo?`
            : `Hola Casa Karem, quiero consultar por productos disponibles${
                selectedCategory !== "all" ? ` en la categoría ${selectedCategory}` : ""
              }.`;
          const whatsappHref = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
            whatsappMessage
          )}`;

          return (
            <div className="flex flex-col items-center justify-center px-4 py-20 rounded-2xl border border-dashed border-gray-300 bg-gray-50">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                {hasActiveFilter ? (
                  <MessageCircle className="h-8 w-8 text-[#25D366]" />
                ) : (
                  <Package className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <h3 className="mt-5 text-center text-base font-semibold text-gray-800">
                {hasActiveFilter
                  ? "Consultar producto por WhatsApp"
                  : "No hay productos disponibles"}
              </h3>
              <p className="mt-1.5 max-w-md text-center text-sm text-gray-500">
                {hasActiveFilter
                  ? trimmedSearch
                    ? `No encontramos "${trimmedSearch}" en el catálogo online, pero podés consultarnos directamente por WhatsApp y te ayudamos a conseguirlo.`
                    : "No hay productos visibles con este filtro, pero podés consultarnos directamente por WhatsApp."
                  : "Los productos aparecerán aquí cuando estén publicados."}
              </p>
              {hasActiveFilter && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1ebe5d] active:scale-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Consultar por WhatsApp
                  </a>
                  <button
                    onClick={() => {
                      setSearch("");
                      searchParams.delete("q");
                      handleSelectCategory("all");
                      setCurrentPage(1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-100 active:scale-95 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {/* Product grid */}
        {!loading && displayProducts.length > 0 && (
          <>
            <div className={`grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 ${
              showAdvancedFilters 
                ? 'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' 
                : 'lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
            }`}>
              {displayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-col items-center gap-4 sm:mt-10">
                {/* Información de rango actual */}
                <p className="text-sm text-gray-600">
                  Mostrando <span className="font-semibold text-gray-900">{startIndex + 1}</span> a{" "}
                  <span className="font-semibold text-gray-900">{Math.min(endIndex, displayTotal)}</span> de{" "}
                  <span className="font-semibold text-gray-900">{displayTotal}</span> productos
                </p>

                {/* Controles de paginación */}
                <div className="flex items-center gap-2">
                  {/* Botón Anterior */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-[#B88B35]/60 hover:bg-[#FCF9F2]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Anterior</span>
                  </button>

                  {/* Números de página */}
                  <div className="flex items-center gap-1">
                    {getPageNumbers().map((page, index) => {
                      if (page === '...') {
                        return (
                          <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                            ...
                          </span>
                        );
                      }

                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`min-w-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                            currentPage === page
                              ? "bg-[#B88B35] text-white shadow-sm ring-1 ring-[#B88B35]"
                              : "border border-gray-200 bg-white text-gray-700 hover:border-[#B88B35]/60 hover:bg-[#FCF9F2]/30"
                          }`}
                          aria-label={`Ir a página ${page}`}
                          aria-current={currentPage === page ? "page" : undefined}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>

                  {/* Botón Siguiente */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-[#B88B35]/60 hover:bg-[#FCF9F2]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
                    aria-label="Página siguiente"
                  >
                    <span className="hidden sm:inline">Siguiente</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Quick View Modal */}
        {quickviewProduct && (
          <ProductQuickView 
            product={quickviewProduct} 
            onClose={() => {
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.delete("quickview");
                return next;
              });
            }} 
          />
        )}
        
          </div>
          {/* Fin del contenedor principal del catálogo */}
        </div>
        {/* Fin del layout con sidebar */}

        {/* ✅ NUEVO: Drawer de Filtros (Mobile - Solo PERFUMES) */}
        {showAdvancedFilters && (
          <FilterSidebar
            isOpen={showFilterSidebar}
            onClose={() => setShowFilterSidebar(false)}
            currency={currency}
            products={allProducts.filter(p => 
              selectedCategory === 'all' ? 
                p.categoryName?.toLowerCase() === 'perfumes' : 
                (p.categoryName?.toLowerCase() === selectedCategory.toLowerCase() || 
                 p.subcategoryName?.toLowerCase() === selectedCategory.toLowerCase())
            )}
            filters={advancedFilters}
            onFiltersChange={setAdvancedFilters}
            isMobile={true}
          />
        )}
      </div>
    </div>
  );
}

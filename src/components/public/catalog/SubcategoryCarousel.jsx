import { memo, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ProductCard from "../ProductCard";

/**
 * SubcategoryCarousel - Carrusel horizontal para una subcategoría específica
 * Muestra hasta 15 productos con scroll horizontal y botón "Ver todos"
 */
function SubcategoryCarouselBase({
  subcategoryName,
  products,
  totalCount,
  onViewAll,
  icon,
}) {
  const scrollContainerRef = useRef(null);

  // Si no hay productos, no renderizar nada
  if (!products || products.length === 0) return null;

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = container.offsetWidth * 0.8;

    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const displayCount = products.length;
  const hasMore = totalCount > displayCount;

  return (
    <section 
      id={`subcategory-${subcategoryName.toLowerCase().replace(/\s+/g, '-')}`}
      className="space-y-3 pb-8 border-b border-gray-100 scroll-mt-32"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          {icon && <div className="shrink-0">{icon}</div>}
          <div>
            <h3 className="text-lg font-bold text-gray-900 sm:text-xl">
              {subcategoryName}
            </h3>
            <p className="text-xs text-gray-500 sm:text-sm">
              {displayCount === totalCount
                ? `${totalCount} ${totalCount === 1 ? "producto" : "productos"}`
                : `Mostrando ${displayCount} de ${totalCount} productos`}
            </p>
          </div>
        </div>

        {/* Botón "Ver todos" - Solo si hay más de 15 productos */}
        {hasMore && (
          <button
            onClick={onViewAll}
            className="group flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-100 hover:text-primary active:scale-95"
          >
            <span>Ver todos ({totalCount})</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
      </div>

      {/* Contenedor del carrusel */}
      <div className="group/carousel relative">
        {/* Botón anterior - Desktop */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110 active:scale-95 opacity-0 group-hover/carousel:opacity-100 lg:flex"
          aria-label={`Ver ${subcategoryName} anteriores`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Scroll container - Anchos ajustados para coincidir EXACTAMENTE con el grid principal */}
        <div
          ref={scrollContainerRef}
          className="grid auto-cols-[calc(50%-0.5rem)] grid-flow-col gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory scroll-smooth sm:auto-cols-[calc(50%-0.75rem)] sm:gap-6 md:auto-cols-[calc(33.333%-1rem)] lg:auto-cols-[calc(25%-1.125rem)] xl:auto-cols-[calc(20%-1.2rem)] 2xl:auto-cols-[calc(16.666%-1.25rem)]"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="snap-start w-full"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {/* Botón siguiente - Desktop */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110 active:scale-95 opacity-0 group-hover/carousel:opacity-100 lg:flex"
          aria-label={`Ver más ${subcategoryName}`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Hint de scroll para móvil */}
        <div className="pointer-events-none absolute bottom-0 right-0 flex items-center gap-1.5 rounded-tl-lg bg-gradient-to-l from-white via-white to-transparent py-2 pl-8 pr-3 lg:hidden">
          <span className="text-xs font-medium text-gray-500">Deslizá</span>
          <ChevronRight className="h-3.5 w-3.5 animate-pulse text-gray-400" />
        </div>
      </div>

      {/* Botón "Ver todos" adicional para mobile - Solo si no se mostró arriba */}
      {hasMore && (
        <button
          onClick={onViewAll}
          className="hidden w-full items-center justify-center gap-1.5 rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 active:scale-[0.98]"
        >
          <span>Ver todos los {totalCount} productos</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </section>
  );
}

const SubcategoryCarousel = memo(SubcategoryCarouselBase);
export default SubcategoryCarousel;

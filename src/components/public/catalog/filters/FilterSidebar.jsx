import { X, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PriceRangeFilter from './PriceRangeFilter';
import BrandFilterV2 from './BrandFilterV2';
import TypeFilter from './TypeFilter';
import SizeFilterV2 from './SizeFilterV2';

export default function FilterSidebar({
  isOpen,
  onClose,
  currency,
  products,
  filters,
  onFiltersChange,
  isMobile = false
}) {
  const handlePriceChange = ({ min, max }) => {
    onFiltersChange({
      ...filters,
      priceMin: min,
      priceMax: max
    });
  };

  const handleBrandsChange = (brands) => {
    onFiltersChange({
      ...filters,
      brands
    });
  };

  const handleTypesChange = (types) => {
    onFiltersChange({
      ...filters,
      types
    });
  };

  const handleSizesChange = (sizes) => {
    onFiltersChange({
      ...filters,
      sizes
    });
  };

  const handleClearAll = () => {
    onFiltersChange({
      priceMin: undefined,
      priceMax: undefined,
      brands: [],
      types: [],
      sizes: []
    });
  };

  const hasActiveFilters = 
    filters.priceMin !== undefined ||
    filters.priceMax !== undefined ||
    (filters.brands && filters.brands.length > 0) ||
    (filters.types && filters.types.length > 0) ||
    (filters.sizes && filters.sizes.length > 0);

  const activeFiltersCount = 
    (filters.priceMin !== undefined || filters.priceMax !== undefined ? 1 : 0) +
    (filters.brands?.length || 0) +
    (filters.types?.length || 0) +
    (filters.sizes?.length || 0);

  // Desktop: Sidebar fijo
  if (!isMobile) {
    return (
      <div className="w-64 bg-white border border-gray-200 rounded-lg p-6 h-fit sticky top-24 min-h-[calc(100vh-12rem)] space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#E30613]" />
            <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
            {activeFiltersCount > 0 && (
              <span className="bg-[#E30613] text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              onClick={handleClearAll}
              className="text-sm text-[#E30613] hover:underline"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Filtros */}
        <div className="space-y-6 divide-y divide-gray-200">
          <PriceRangeFilter
            products={products}
            onFilterChange={handlePriceChange}
            currentMin={filters.priceMin}
            currentMax={filters.priceMax}
          />

          <div className="pt-6">
            <BrandFilterV2
              products={products}
              selectedBrands={filters.brands || []}
              onFilterChange={handleBrandsChange}
            />
          </div>

          <div className="pt-6">
            <TypeFilter
              products={products}
              selectedTypes={filters.types || []}
              onFilterChange={handleTypesChange}
            />
          </div>

          <div className="pt-6">
            <SizeFilterV2
              products={products}
              selectedSizes={filters.sizes || []}
              onFilterChange={handleSizesChange}
            />
          </div>
        </div>
      </div>
    );
  }

  // Mobile: Drawer deslizante
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-white z-50 shadow-2xl overflow-y-auto lg:hidden"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-[#E30613]" />
                <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
                {activeFiltersCount > 0 && (
                  <span className="bg-[#E30613] text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    {activeFiltersCount}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filtros */}
            <div className="p-4 space-y-6 divide-y divide-gray-200">
              <PriceRangeFilter
                products={products}
                onFilterChange={handlePriceChange}
                currentMin={filters.priceMin}
                currentMax={filters.priceMax}
              />

              <div className="pt-6">
                <BrandFilterV2
                  products={products}
                  selectedBrands={filters.brands || []}
                  onFilterChange={handleBrandsChange}
                />
              </div>

              <div className="pt-6">
                <TypeFilter
                  products={products}
                  selectedTypes={filters.types || []}
                  onFilterChange={handleTypesChange}
                />
              </div>

              <div className="pt-6">
                <SizeFilterV2
                  products={products}
                  selectedSizes={filters.sizes || []}
                  onFilterChange={handleSizesChange}
                />
              </div>
            </div>

            {/* Footer con botones */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex gap-2">
              <button
                onClick={handleClearAll}
                disabled={!hasActiveFilters}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Limpiar Todo
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-[#E30613] text-white rounded-lg hover:bg-[#c00510] transition-colors font-medium"
              >
                Ver Resultados
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

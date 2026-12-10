import { useState, useEffect } from 'react';
import { Tag, Search } from 'lucide-react';

const INITIAL_DISPLAY_COUNT = 15; // 15 marcas inicialmente

export default function BrandFilterV2({ products, selectedBrands = [], onFilterChange }) {
  console.log('🚨🚨🚨 USANDO BRANDFILTER V2 - MOSTRANDO 15 MARCAS 🚨🚨🚨');
  
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Extraer marcas únicas y contar productos
  useEffect(() => {
    if (products && products.length > 0) {
      const brandCounts = {};
      
      products.forEach(product => {
        // Buscar marca en las especificaciones
        let brand = 'Sin marca';
        
        if (product.specifications && Array.isArray(product.specifications)) {
          const brandSpec = product.specifications.find(
            spec => spec.name && spec.name.toLowerCase() === 'marca'
          );
          
          if (brandSpec && brandSpec.value && brandSpec.value.trim()) {
            brand = brandSpec.value.trim();
          }
        }
        
        // Si no está en especificaciones, intentar con product.brand (fallback)
        if (brand === 'Sin marca' && product.brand) {
          brand = product.brand;
        }
        
        brandCounts[brand] = (brandCounts[brand] || 0) + 1;
      });

      const brandsArray = Object.entries(brandCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count); // Ordenar por cantidad

      setBrands(brandsArray);
    }
  }, [products]);

  const filteredBrands = brands.filter(brand =>
    brand.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Mostrar 15 marcas inicialmente
  const displayedBrands = showAll ? filteredBrands : filteredBrands.slice(0, INITIAL_DISPLAY_COUNT);

  const handleToggleBrand = (brandName) => {
    const newSelected = selectedBrands.includes(brandName)
      ? selectedBrands.filter(b => b !== brandName)
      : [...selectedBrands, brandName];
    
    onFilterChange(newSelected);
  };

  const handleClearAll = () => {
    onFilterChange([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">
          Marca
        </h3>
        {selectedBrands.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-[#E30613] hover:underline"
          >
            Limpiar ({selectedBrands.length})
          </button>
        )}
      </div>

      {/* Buscador de marcas */}
      {brands.length > INITIAL_DISPLAY_COUNT && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar marca..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B88B35] focus:border-transparent text-sm"
          />
        </div>
      )}

      {/* Lista de marcas */}
      <div className={`space-y-2 ${filteredBrands.length > INITIAL_DISPLAY_COUNT ? 'h-[640px] overflow-y-auto' : ''}`}>
        {displayedBrands.length > 0 ? (
          displayedBrands.map(brand => (
            <label
              key={brand.name}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.name)}
                onChange={() => handleToggleBrand(brand.name)}
                className="w-4 h-4 text-[#E30613] border-gray-300 rounded focus:ring-[#B88B35]"
              />
              <span className="text-sm text-gray-700 flex-1">
                {brand.name}
              </span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {brand.count}
              </span>
            </label>
          ))
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">
            No se encontraron marcas
          </p>
        )}
      </div>

      {/* Botón Ver más/menos */}
      {filteredBrands.length > INITIAL_DISPLAY_COUNT && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-sm text-[#B88B35] hover:text-[#967424] font-medium transition-colors"
        >
          {showAll ? 'Ver menos' : `Ver todas (${filteredBrands.length})`}
        </button>
      )}
    </div>
  );
}

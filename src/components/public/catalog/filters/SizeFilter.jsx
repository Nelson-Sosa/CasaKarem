import { useState, useEffect } from 'react';
import { Ruler } from 'lucide-react';

export default function SizeFilter({ products, selectedSizes = [], onFilterChange }) {
  const [sizes, setSizes] = useState([]);
  const [showAll, setShowAll] = useState(false);

  // Extraer tamaños únicos y contar productos
  useEffect(() => {
    if (products && products.length > 0) {
      const sizeCounts = {};
      
      products.forEach(product => {
        // Buscar tamaño en las especificaciones
        if (product.specifications && Array.isArray(product.specifications)) {
          const sizeSpec = product.specifications.find(
            spec => spec.name && spec.name.toLowerCase() === 'tamaño'
          );
          
          if (sizeSpec && sizeSpec.value && sizeSpec.value.trim()) {
            const size = sizeSpec.value.trim();
            sizeCounts[size] = (sizeCounts[size] || 0) + 1;
          }
        }
      });

      // Convertir a array y ordenar
      const sizesArray = Object.entries(sizeCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => {
          // Intentar ordenar numéricamente si hay números en el texto
          const numA = parseFloat(a.name.match(/\d+/)?.[0] || 0);
          const numB = parseFloat(b.name.match(/\d+/)?.[0] || 0);
          
          if (numA && numB) {
            return numA - numB; // Orden ascendente por tamaño
          }
          
          return a.name.localeCompare(b.name); // Orden alfabético
        });

      setSizes(sizesArray);
    }
  }, [products]);

  const handleToggleSize = (sizeName) => {
    const newSelected = selectedSizes.includes(sizeName)
      ? selectedSizes.filter(s => s !== sizeName)
      : [...selectedSizes, sizeName];
    
    onFilterChange(newSelected);
  };

  const handleClearAll = () => {
    onFilterChange([]);
  };

  if (sizes.length === 0) {
    return null; // No mostrar el filtro si no hay tamaños
  }

  // Mostrar 15 tamaños inicialmente
  const displayedSizes = showAll ? sizes : sizes.slice(0, 15);
  
  console.log('📏 SizeFilter - Total sizes:', sizes.length, 'Displaying:', displayedSizes.length);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Ruler className="w-4 h-4 text-[#B88B35]" />
          Tamaño
        </h3>
        {selectedSizes.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-[#E30613] hover:underline"
          >
            Limpiar ({selectedSizes.length})
          </button>
        )}
      </div>

      {/* Lista de tamaños */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {displayedSizes.map(size => (
          <label
            key={size.name}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
          >
            <input
              type="checkbox"
              checked={selectedSizes.includes(size.name)}
              onChange={() => handleToggleSize(size.name)}
              className="w-4 h-4 text-[#E30613] border-gray-300 rounded focus:ring-[#B88B35]"
            />
            <span className="text-sm text-gray-700 flex-1">
              {size.name}
            </span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {size.count}
            </span>
          </label>
        ))}
      </div>

      {/* Botón Ver más/menos */}
      {sizes.length > 15 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-sm text-[#B88B35] hover:text-[#967424] font-medium transition-colors"
        >
          {showAll ? 'Ver menos' : `Ver todos (${sizes.length})`}
        </button>
      )}
    </div>
  );
}

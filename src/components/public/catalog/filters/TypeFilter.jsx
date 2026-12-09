import { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';

export default function TypeFilter({ products, selectedTypes = [], onFilterChange }) {
  const [types, setTypes] = useState([]);

  // Extraer subcategorías únicas y contar productos
  useEffect(() => {
    if (products && products.length > 0) {
      const typeCounts = {};
      
      products.forEach(product => {
        const type = product.subcategoryName || 'Sin clasificar';
        typeCounts[type] = (typeCounts[type] || 0) + 1;
      });

      const typesArray = Object.entries(typeCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count); // Ordenar por cantidad

      setTypes(typesArray);
    }
  }, [products]);

  const handleToggleType = (typeName) => {
    const newSelected = selectedTypes.includes(typeName)
      ? selectedTypes.filter(t => t !== typeName)
      : [...selectedTypes, typeName];
    
    onFilterChange(newSelected);
  };

  const handleClearAll = () => {
    onFilterChange([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#B88B35]" />
          Tipo de Producto
        </h3>
        {selectedTypes.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-[#E30613] hover:underline"
          >
            Limpiar ({selectedTypes.length})
          </button>
        )}
      </div>

      {/* Lista de tipos */}
      <div className="space-y-2">
        {types.length > 0 ? (
          types.map(type => (
            <label
              key={type.name}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(type.name)}
                onChange={() => handleToggleType(type.name)}
                className="w-4 h-4 text-[#E30613] border-gray-300 rounded focus:ring-[#B88B35]"
              />
              <span className="text-sm text-gray-700 flex-1">
                {type.name}
              </span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {type.count}
              </span>
            </label>
          ))
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">
            No hay tipos disponibles
          </p>
        )}
      </div>
    </div>
  );
}

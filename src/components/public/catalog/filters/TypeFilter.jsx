import { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';

const INITIAL_DISPLAY_COUNT = 5; // 5 tipos inicialmente

export default function TypeFilter({ products, selectedTypes = [], onFilterChange }) {
  const [types, setTypes] = useState([]);
  const [showAll, setShowAll] = useState(false);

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

  // Mostrar 8 tipos inicialmente
  const displayedTypes = showAll ? types : types.slice(0, INITIAL_DISPLAY_COUNT);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">
          Tipo de Perfume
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
      <div className={`space-y-2 ${types.length > INITIAL_DISPLAY_COUNT ? 'h-[180px] overflow-y-auto' : ''}`}>
        {displayedTypes.length > 0 ? (
          displayedTypes.map(type => (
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

      {/* Botón Ver todos/menos */}
      {types.length > INITIAL_DISPLAY_COUNT && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-sm text-[#B88B35] hover:text-[#967424] font-medium transition-colors"
        >
          {showAll ? 'Ver menos' : `Ver todos (${types.length})`}
        </button>
      )}
    </div>
  );
}

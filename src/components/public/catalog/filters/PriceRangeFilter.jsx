import { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';

export default function PriceRangeFilter({ 
  currency, 
  products, 
  onFilterChange,
  currentMin,
  currentMax 
}) {
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [priceStats, setPriceStats] = useState({ min: 0, max: 0 });

  // Calcular rango de precios disponibles
  useEffect(() => {
    if (products && products.length > 0) {
      const prices = products
        .map(p => p.salePrice || 0)
        .filter(p => p > 0);
      
      if (prices.length > 0) {
        setPriceStats({
          min: Math.floor(Math.min(...prices)),
          max: Math.ceil(Math.max(...prices))
        });
      }
    }
  }, [products]);

  // Sincronizar con valores externos
  useEffect(() => {
    if (currentMin !== undefined) setMinPrice(currentMin);
    if (currentMax !== undefined) setMaxPrice(currentMax);
  }, [currentMin, currentMax]);

  const handleApply = () => {
    const min = minPrice === '' ? undefined : Number(minPrice);
    const max = maxPrice === '' ? undefined : Number(maxPrice);
    
    if (min !== undefined && max !== undefined && min > max) {
      alert('El precio mínimo no puede ser mayor al máximo');
      return;
    }
    
    onFilterChange({ min, max });
  };

  const handleClear = () => {
    setMinPrice('');
    setMaxPrice('');
    onFilterChange({ min: undefined, max: undefined });
  };

  const formatPrice = (price) => {
    if (!price) return '0';
    return new Intl.NumberFormat('es-PY').format(price);
  };

  const isActive = minPrice !== '' || maxPrice !== '';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-[#B88B35]" />
          Rango de Precio
        </h3>
        {isActive && (
          <button
            onClick={handleClear}
            className="text-xs text-[#E30613] hover:underline"
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="text-xs text-gray-500">
        Disponible: {currency} {formatPrice(priceStats.min)} - {currency} {formatPrice(priceStats.max)}
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs text-gray-600 block mb-1">Precio Mínimo</label>
          <input
            type="number"
            placeholder="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            min={0}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B88B35] focus:border-transparent text-sm"
          />
        </div>

        <div>
          <label className="text-xs text-gray-600 block mb-1">Precio Máximo</label>
          <input
            type="number"
            placeholder={priceStats.max}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            min={0}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#B88B35] focus:border-transparent text-sm"
          />
        </div>
      </div>

      <button
        onClick={handleApply}
        className="w-full bg-[#E30613] text-white py-2 rounded-lg hover:bg-[#c00510] transition-colors text-sm font-medium"
      >
        Aplicar Filtro
      </button>
    </div>
  );
}

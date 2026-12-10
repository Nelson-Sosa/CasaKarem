import { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { useCurrency } from '../../../../context/CurrencyContext';

export default function PriceRangeFilter({ 
  products, 
  onFilterChange,
  currentMin,
  currentMax 
}) {
  const { currency, toPYG } = useCurrency();
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [priceStats, setPriceStats] = useState({ min: 0, max: 0 });

  // Calcular rango de precios disponibles en la moneda seleccionada
  useEffect(() => {
    if (products && products.length > 0) {
      // Convertir todos los precios a la moneda actual
      const prices = products
        .map(p => {
          const price = p.salePrice || 0;
          if (price <= 0) return 0;
          return toPYG(price, p.priceCurrency);
        })
        .filter(p => p > 0);
      
      if (prices.length > 0) {
        setPriceStats({
          min: Math.floor(Math.min(...prices)),
          max: Math.ceil(Math.max(...prices))
        });
      }
    }
  }, [products, currency, toPYG]);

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
    return new Intl.NumberFormat('es-PY').format(Math.round(price));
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

      <div className="space-y-2">
        <div>
          <label className="text-xs text-gray-600 block mb-1">Precio Mínimo ({currency})</label>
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
          <label className="text-xs text-gray-600 block mb-1">Precio Máximo ({currency})</label>
          <input
            type="number"
            placeholder=""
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

import { useState, useEffect, useRef } from "react";
import { Award, ChevronDown, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getActiveBrands } from "../../services/brandService";
import { useNavigate } from "react-router-dom";

/**
 * Dropdown de Marcas - Para usar en Navbar o como menú desplegable
 * Diseño limpio y simétrico con altura uniforme
 */
export default function BrandsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Cargar marcas al abrir
  useEffect(() => {
    if (isOpen && brands.length === 0) {
      loadBrands();
    }
  }, [isOpen]);

  // Cerrar al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const data = await getActiveBrands();
      setBrands(data);
    } catch (error) {
      console.error("Error loading brands:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAll = () => {
    setIsOpen(false);
    navigate("/marcas");
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Botón Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition-all hover:bg-white/20 active:scale-95"
      >
        <Award className="h-4 w-4" />
        <span>Marcas</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white shadow-xl"
          >
            {/* Header */}
            <div className="border-b border-gray-100 px-4 py-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#8A641E]">
                  Nuestras Marcas
                </h3>
                <span className="text-xs text-gray-500">
                  {brands.length} {brands.length === 1 ? "marca" : "marcas"}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {loading ? (
                <div className="flex h-32 items-center justify-center">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#B88B35] border-t-transparent" />
                </div>
              ) : brands.length === 0 ? (
                <div className="flex h-32 flex-col items-center justify-center text-center">
                  <Award className="h-10 w-10 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-500">No hay marcas disponibles</p>
                </div>
              ) : (
                <>
                  {/* Grid de marcas - 3 columnas */}
                  <div className="grid grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {brands.slice(0, 12).map((brand) => (
                      <div
                        key={brand.id}
                        className="group relative h-20 flex items-center justify-center rounded-md border border-gray-200/80 bg-white p-3 transition-all duration-200 hover:border-[#B88B35] hover:shadow-sm"
                      >
                        {brand.logoUrl ? (
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="max-h-8 max-w-[80%] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
                          />
                        ) : (
                          <span className="text-center text-[10px] font-bold text-gray-400 leading-tight">
                            {brand.name}
                          </span>
                        )}

                        {/* Tooltip con nombre */}
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#8A641E] px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none">
                          {brand.name}
                        </div>

                        {/* Link a website */}
                        {brand.website && (
                          <a
                            href={brand.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="absolute inset-0 flex items-center justify-center rounded-md bg-[#8A641E]/90 opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            <ExternalLink className="h-4 w-4 text-white" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Ver todas - si hay más de 12 */}
                  {brands.length > 12 && (
                    <p className="mt-3 text-center text-xs text-gray-500">
                      +{brands.length - 12} marcas más
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Footer - Botón Ver Todas */}
            <div className="border-t border-gray-100 p-3">
              <button
                onClick={handleViewAll}
                className="w-full rounded-lg bg-gradient-to-r from-[#8A641E] to-[#B88B35] py-2 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-95"
              >
                Ver Todas las Marcas
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

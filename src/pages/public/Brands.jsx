import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Award, ExternalLink, Loader2 } from "lucide-react";
import { getActiveBrands } from "../../services/brandService";
import toast from "react-hot-toast";

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const data = await getActiveBrands();
      setBrands(data);
    } catch (error) {
      console.error("Error loading brands:", error);
      // No mostrar toast de error si es problema de permisos (colección vacía)
      if (error.code !== "permission-denied") {
        toast.error("Error al cargar las marcas");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#B88B35]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-[#FCF9F2]">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#8A641E] via-[#B88B35] to-[#C9A048] text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/pattern-gold.svg')] bg-repeat opacity-20" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
                <Award className="h-5 w-5" />
                <span className="text-sm font-bold uppercase tracking-wider">Marcas Oficiales</span>
              </div>
              
              <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl lg:text-5xl">
                Nuestras Marcas
              </h1>
              
              <p className="mt-2 max-w-2xl text-base sm:text-lg text-white/90 font-medium">
                Trabajamos con las mejores marcas del mercado, garantizando calidad y originalidad en cada producto
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Brands Grid */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {brands.length === 0 ? (
          <div className="text-center py-12">
            <Award className="mx-auto h-16 w-16 text-gray-300" />
            <p className="mt-4 text-lg text-gray-500">No hay marcas disponibles en este momento</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {brands.map((brand, index) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
              >
                {/* Tarjeta uniforme con altura fija */}
                <div className="group relative h-24 sm:h-28 flex items-center justify-center rounded-lg border border-gray-200/80 bg-white p-4 transition-all duration-200 hover:border-[#B88B35] hover:shadow-md hover:shadow-[#B88B35]/10">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="max-h-10 sm:max-h-12 max-w-[80%] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-center text-xs font-bold text-gray-400">
                        {brand.name}
                      </span>
                    </div>
                  )}
                  
                  {/* Overlay con nombre y website - solo visible en hover */}
                  {brand.logoUrl && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-gradient-to-t from-[#8A641E]/95 via-[#8A641E]/90 to-[#8A641E]/85 opacity-0 transition-opacity duration-200 group-hover:opacity-100 p-3">
                      <p className="text-center text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">
                        {brand.name}
                      </p>
                      
                      {brand.website && (
                        <a
                          href={brand.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10px] sm:text-xs font-semibold text-[#8A641E] transition-all hover:bg-white hover:scale-105"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Visitar</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
        
        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 rounded-2xl border border-[#B88B35]/30 bg-white p-6 text-center shadow-lg sm:p-8"
        >
          <Award className="mx-auto h-12 w-12 text-[#B88B35]" />
          <h2 className="mt-4 text-xl font-black uppercase text-gray-900">
            Garantía de Originalidad
          </h2>
          <p className="mt-2 text-gray-600">
            Todos nuestros productos son 100% originales. Trabajamos directamente con distribuidores autorizados
            para garantizar la autenticidad de cada marca.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

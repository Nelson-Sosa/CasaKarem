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
        
        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-lg font-black uppercase tracking-tight sm:text-xl lg:text-2xl">
                Nuestras Marcas
              </h1>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Brands Grid */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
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
                <div className="group relative h-24 sm:h-28 flex items-center justify-center rounded-lg border border-gray-200/80 bg-white p-4 transition-all duration-300 hover:border-gray-300 hover:shadow-lg hover:shadow-gray-200/50 hover:-translate-y-0.5">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="max-h-10 sm:max-h-12 max-w-[80%] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-center text-xs font-bold text-gray-400">
                        {brand.name}
                      </span>
                    </div>
                  )}
                  
                  {/* Tooltip con nombre y website - aparece arriba del logo */}
                  {brand.logoUrl && (
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 z-10">
                      <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs font-medium whitespace-nowrap">
                        <p className="font-semibold">{brand.name}</p>
                        {brand.website && (
                          <a
                            href={brand.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-1 flex items-center gap-1 text-[10px] text-blue-300 hover:text-blue-200"
                          >
                            <ExternalLink className="h-2.5 w-2.5" />
                            <span>Visitar sitio</span>
                          </a>
                        )}
                        {/* Flecha tooltip */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

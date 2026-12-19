import { memo } from "react";
import { Sparkles, User, Users, Package } from "lucide-react";
import SubcategoryCarousel from "./SubcategoryCarousel";

/**
 * SubcategoryCarouselsSection - Sección contenedora de todos los carruseles de subcategorías
 * Se muestra cuando el usuario selecciona una categoría padre con subcategorías
 */
function SubcategoryCarouselsSectionBase({
  categoryName,
  subcategories,
  productsBySubcategory,
  onViewAll,
}) {
  // Si no hay subcategorías o productos, no renderizar
  if (!subcategories || subcategories.length === 0) return null;

  // Iconos por subcategoría (personalizable)
  const getIconForSubcategory = (subcatName) => {
    const name = subcatName.toLowerCase();
    
    if (name.includes("mujer") || name.includes("femenino")) {
      return <User className="h-4 w-4 text-pink-500" />;
    }
    if (name.includes("hombre") || name.includes("masculino")) {
      return <User className="h-4 w-4 text-blue-500" />;
    }
    if (name.includes("unisex") || name.includes("todos")) {
      return <Users className="h-4 w-4 text-purple-500" />;
    }
    if (name.includes("niño") || name.includes("infantil")) {
      return <Sparkles className="h-4 w-4 text-yellow-500" />;
    }
    
    // Sin icono por defecto
    return null;
  };

  return (
    <div id="exploracion-subcategorias" className="space-y-6 mb-12 scroll-mt-32 md:scroll-mt-36">
      {/* Header de la sección */}
      <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
        <div className="h-9 w-1.5 shrink-0 bg-gradient-to-b from-primary to-primary/60 rounded-full mt-1" />
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Explorá {categoryName}
          </h2>
          <p className="mt-1 text-sm text-gray-600 sm:text-base">
            Descubrí nuestras colecciones organizadas por categoría
          </p>
        </div>
      </div>

      {/* Carruseles de subcategorías */}
      <div className="space-y-8">
        {subcategories.map((subcat) => {
          const products = productsBySubcategory[subcat.name] || [];
          const totalCount = productsBySubcategory[`${subcat.name}_total`] || products.length;

          return (
            <SubcategoryCarousel
              key={subcat.id}
              subcategoryName={subcat.name}
              products={products}
              totalCount={totalCount}
              onViewAll={() => onViewAll(subcat.name)}
              icon={getIconForSubcategory(subcat.name)}
            />
          );
        })}
      </div>
    </div>
  );
}

const SubcategoryCarouselsSection = memo(SubcategoryCarouselsSectionBase);
export default SubcategoryCarouselsSection;

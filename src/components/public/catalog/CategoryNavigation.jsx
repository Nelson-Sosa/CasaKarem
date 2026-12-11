import { memo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
function CategoryNavigationBase({ categoriesGrouped = [], selectedCategory, onSelectCategory }) {
  const [hoveredItem, setHoveredItem] = useState(null);
  const [dropdownPos, setDropdownPos] = useState({ left: 0, top: 0 });
  const hoverTimeout = useRef(null);
  const buttonRefs = useRef({});

  function handleMouseEnter(id) {
    clearTimeout(hoverTimeout.current);
    const btn = buttonRefs.current[id];
    if (btn) {
      const rect = btn.getBoundingClientRect();
      setDropdownPos({ left: rect.left, top: rect.bottom + 6 });
    }
    setHoveredItem(id);
  }

  function handleMouseLeave() {
    hoverTimeout.current = setTimeout(() => setHoveredItem(null), 150);
  }

  const isAllActive = !selectedCategory || selectedCategory === "all";

  const handleSelectAll = () => {
    onSelectCategory("all");
    const resultsSection = document.getElementById("catalogo-completo");
    if (resultsSection) {
      resultsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Categorías principales para la barra
  const categoryItems = categoriesGrouped.map((cat) => ({
    id: cat.name,
    label: cat.name,
    action: () => {
      // Siempre ir a la categoría padre
      onSelectCategory(cat.name);
      
      // Si tiene subcategorías, hacer scroll a la primera sección después de navegar
      if (cat.subcategories && cat.subcategories.length > 0) {
        setTimeout(() => {
          const firstSubcategoryId = `subcategory-${cat.subcategories[0].name.toLowerCase().replace(/\s+/g, '-')}`;
          const firstSection = document.getElementById(firstSubcategoryId);
          if (firstSection) {
            firstSection.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 150);
      }
    },
    subcategories: cat.subcategories || [],
  }));

  const hoveredNavItem =
    hoveredItem === "all"
      ? {
          id: "all",
          label: "todas las categorías",
          action: () => onSelectCategory("all"),
          subcategories: categoriesGrouped,
        }
      : categoryItems.find((i) => i.id === hoveredItem);

  return (
    <nav className="sticky top-[64px] md:top-[80px] z-40 bg-[#E30613] shadow-md border-b border-[#c70510]">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="hide-scrollbar flex items-center gap-2 sm:gap-3 lg:gap-6 overflow-x-auto py-2 whitespace-nowrap [-webkit-overflow-scrolling:touch]">
          
          {/* Botón 'Todos' (Píldora exclusiva para vista móvil < 768px) */}
          <div className="block md:hidden shrink-0">
            <button
              type="button"
              onClick={handleSelectAll}
              className={`flex items-center justify-center px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-150 select-none cursor-pointer rounded-[4px] ${
                isAllActive
                  ? "text-white bg-white/25 shadow-inner"
                  : "text-white/95 hover:text-white hover:bg-white/15 active:scale-95"
              }`}
            >
              <span>Todos</span>
            </button>
          </div>

          {/* Botón blanco 'Categorías' (solo visible en desktop/notebook) */}
          <div
            className="hidden lg:block relative shrink-0"
            onMouseEnter={() => handleMouseEnter("all")}
            onMouseLeave={handleMouseLeave}
            ref={(el) => { buttonRefs.current["all"] = el; }}
          >
            <button
              onClick={() => onSelectCategory("all")}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-[4px] bg-white text-[#E30613] font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 hover:bg-gray-100 active:scale-95 select-none cursor-pointer ${
                isAllActive ? "ring-2 ring-white/70 shadow" : ""
              }`}
            >
              <span>Categorías</span>
              {categoriesGrouped.length > 0 && (
                <ChevronDown
                  className={`hidden lg:block h-3.5 w-3.5 text-[#E30613] transition-transform duration-200 ${
                    hoveredItem === "all" ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>
          </div>

          {/* Lista de categorías con texto blanco sobre fondo rojo */}
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-4 shrink-0">
            {categoryItems.map((item) => {
              const isActive = item.id === selectedCategory;
              const hasChildren = item.subcategories.length > 0;
              const isHovered = hoveredItem === item.id;

              return (
                <div
                  key={item.id}
                  className="relative shrink-0"
                  onMouseEnter={() => handleMouseEnter(item.id)}
                  onMouseLeave={handleMouseLeave}
                  ref={(el) => { buttonRefs.current[item.id] = el; }}
                >
                  <button
                    onClick={item.action}
                    className={`relative flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold transition-all duration-150 whitespace-nowrap select-none cursor-pointer rounded-[4px] ${
                      isActive
                        ? "text-white bg-white/25 shadow-inner"
                        : "text-white/95 hover:text-white hover:bg-white/15"
                    }`}
                  >
                    <span>{item.label}</span>
                    {hasChildren && (
                      <ChevronDown
                        className={`hidden lg:block h-3 w-3 text-white/80 transition-transform duration-200 ${
                          isHovered ? "rotate-180 text-white" : ""
                        }`}
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Dropdown renderizado con posición fija para evitar recortes - SOLO DESKTOP */}
      <AnimatePresence>
        {hoveredNavItem && hoveredNavItem.subcategories.length > 0 && (
          <motion.div
            key={hoveredNavItem.id}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            style={{ position: "fixed", left: dropdownPos.left, top: dropdownPos.top }}
            className="hidden lg:block z-[9999] min-w-[210px] max-h-[380px] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-2xl"
            onMouseEnter={() => {
              clearTimeout(hoverTimeout.current);
              setHoveredItem(hoveredNavItem.id);
            }}
            onMouseLeave={handleMouseLeave}
          >
            {/* Botón de acceso a toda la sección */}
            <button
              onClick={() => {
                // Si es "all" (Categorías), ir a todas
                if (hoveredNavItem.id === "all") {
                  onSelectCategory("all");
                  setHoveredItem(null);
                  return;
                }
                
                // Para categorías principales, ir a la categoría padre
                hoveredNavItem.action();
                setHoveredItem(null);
                
                // Si tiene subcategorías, hacer scroll a la primera sección
                if (hoveredNavItem.subcategories && hoveredNavItem.subcategories.length > 0) {
                  setTimeout(() => {
                    const firstSubcategoryId = `subcategory-${hoveredNavItem.subcategories[0].name.toLowerCase().replace(/\s+/g, '-')}`;
                    const firstSection = document.getElementById(firstSubcategoryId);
                    if (firstSection) {
                      firstSection.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }, 150);
                }
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs sm:text-sm font-bold text-[#E30613] transition-colors hover:bg-red-50"
            >
              Explorar {hoveredNavItem.label}
            </button>
            <div className="mx-3 my-1 border-t border-slate-100" />
            
            {/* Listado de subcategorías */}
            {hoveredNavItem.subcategories.map((sub) => (
              <button
                key={sub.id || sub.name}
                onClick={() => {
                  onSelectCategory(sub.name);
                  setHoveredItem(null);
                }}
                className={`flex w-full items-center px-4 py-2 text-left text-xs sm:text-sm transition-colors hover:bg-red-50/70 hover:text-[#E30613] ${
                  selectedCategory === sub.name
                    ? "font-bold text-[#E30613] bg-red-50"
                    : "text-gray-700"
                }`}
              >
                <span>{sub.name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

const CategoryNavigation = memo(CategoryNavigationBase);
export default CategoryNavigation;

import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { getActiveBanners } from "../../../services/bannerService";

const STATIC_BANNERS = [
  {
    id: 1,
    src: "/bannerPerfumesMejorado.jpg",
    alt: "Perfumería de Lujo Casa Karem",
    objectPositionClass: "object-center lg:object-[center_45%] xl:object-[center_50%]",
    hasButton: true,
    category: "PERFUMES",
    buttonText: "Comprar Ahora",
    // Mobile sin cambios, desktop responsive
    buttonWrapperClass: "left-[23.6%] -translate-x-1/2 top-[59%] md:left-[23.3%] md:bottom-[38%] md:top-auto lg:bottom-[36%] xl:bottom-[32%]",
    buttonClass:
      "rounded-lg bg-[#E30613] px-2.5 py-1 md:px-6 md:py-2.5 lg:px-8 lg:py-3.5 xl:px-9 text-[9px] md:text-sm lg:text-base font-bold uppercase tracking-wider text-white shadow-2xl transition-all hover:bg-[#C20510] hover:shadow-[0_10px_40px_rgba(227,6,19,0.5)] hover:scale-[1.03] active:scale-[0.98] cursor-pointer",
  },
  {
    id: 2,
    src: "/bannerElectronicaOficial.webp",
    alt: "Electrónica y Tecnología",
    objectPositionClass: "object-center md:object-[center_42%] lg:object-[center_28%]",
    fitClass: "object-contain md:object-cover bg-[#E2E4E3]",
    hasButton: true,
    category: null,
    clickNavigatesToCategory: true,
    buttonText: "COMPRAR AHORA",
    // Mobile sin cambios, desktop responsive desde bottom
    buttonWrapperClass: "left-[24%] -translate-x-1/2 top-[53%] md:left-[24%] md:bottom-[50%] md:top-auto lg:bottom-[48%] xl:bottom-[36%]",
    buttonClass:
      "whitespace-nowrap rounded-md bg-red-600 px-3 py-1.5 sm:px-5 sm:py-2 md:px-6 md:py-2.5 lg:px-7 lg:py-3 xl:px-7 text-[11px] sm:text-xs md:text-sm lg:text-base font-bold uppercase tracking-wide text-white shadow-md transition-all hover:bg-red-700 hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] cursor-pointer",
  },
  {
    id: 3,
    src: "/banner3.webp",
    alt: "Casa Karem — Perfumes 100% Originales",
    objectPositionClass: "object-center md:object-[center_14%] xl:object-center",
    fitClass: "object-cover xl:object-contain xl:bg-black",
    hasButton: false,
    category: "PERFUMES",
    clickNavigatesToCategory: true,
  },
  {
    // ============================================================================
    // BANNER 4: Jean Paul Gaultier Le Male Collection
    // ============================================================================
    // Especificaciones técnicas:
    // - Imagen: 1920x1080px (16:9) - banner3Perfumes.webp
    // - 100% Responsivo: móviles, notebooks, monitores 22"+
    // - Mobile: object-position enfoca las 4 fragancias centrales (35%-40%)
    // - Desktop: centrado perfecto (center center)
    // - Altura mínima en móvil para evitar que se vea diminuto
    // - Carga optimizada con srcset para diferentes resoluciones
    // ============================================================================
    id: 4,
    src: "/banner3Perfumes.webp",
    
    // Carga responsiva: versión optimizada según viewport
    srcSet: "/banner3Perfumes.webp 1920w, /banner3Perfumes.webp 800w",
    sizes: "(max-width: 768px) 800px, 1920px",
    
    alt: "Casa Karem - Colección Jean Paul Gaultier Le Male - Perfumería de Lujo",
    
    // Posicionamiento adaptativo por breakpoint:
    // Mobile (< 640px): center 35% - Enfoca las 4 fragancias, oculta márgenes vacíos
    // Small (640-1023px): center 40% - Ajuste intermedio
    // Notebook/Desktop (≥ 1024px): center center - Centrado perfecto
    objectPositionClass: "object-[center_35%] sm:object-[center_40%] md:object-center lg:object-center xl:object-center",
    
    // object-cover: Cubre todo el contenedor sin deformarse
    fitClass: "object-cover",
    
    // Interacción: Botón CTA + Click en banner lleva a categoría Perfumes
    hasButton: true,
    category: "PERFUMES",
    clickNavigatesToCategory: true,
    buttonText: "VER COLECCIÓN",
    
    // Posición del botón CTA - Centrado horizontalmente, desde bottom:
    // Mobile: 10% desde abajo
    // MD: 12% desde abajo
    // LG: 10% desde abajo (notebooks 1024-1279px)
    // XL: 7% desde abajo (notebooks 1280-1535px - específico para 1366x768 - SUBIDO)
    // 2XL: 16% desde abajo (monitores grandes 1536px+)
    buttonWrapperClass: "left-1/2 -translate-x-1/2 bottom-[10%] md:bottom-[12%] lg:bottom-[10%] xl:bottom-[7%] 2xl:bottom-[16%]",
    
    // Estilo limpio y minimalista - Fondo blanco con texto negro elegante
    // Tamaño reducido y más discreto
    buttonClass:
      "whitespace-nowrap rounded-md bg-white/95 backdrop-blur-sm border border-gray-200/50 px-3 py-1 sm:px-4 sm:py-1.5 md:px-5 md:py-1.5 lg:px-6 lg:py-2 text-[9px] sm:text-[10px] md:text-xs lg:text-xs font-semibold uppercase tracking-wide text-gray-900 shadow-lg transition-all hover:bg-white hover:shadow-xl hover:scale-[1.03] hover:border-gray-300 active:scale-[0.97] cursor-pointer",
  },
  {
    // ============================================================================
    // BANNER 5: Jean Paul Gaultier Le Male Collection (banner4.webp)
    // ============================================================================
    // Especificaciones técnicas COMPLETAS:
    // - Imagen: 1920x1080px (16:9) - banner4.webp
    // - 100% Responsivo optimizado para móviles, notebooks, monitores 22"+
    // - Mobile: Altura mínima 240px, object-fit cover enfocado en contenido central
    // - Tablet: Transición suave manteniendo legibilidad
    // - Notebook: Ancho completo sin scroll lateral, altura balanceada
    // - Monitor 22"+: Max-height controlado, centrado perfecto
    // - Carga optimizada con srcset
    // - Clickeable 100% responsivo
    // ============================================================================
    id: 5,
    src: "/banner4.webp",
    
    // Carga responsiva optimizada:
    // - Mobile: versión 800px (reduce peso y tiempo de carga)
    // - Desktop: versión 1920px (calidad completa)
    srcSet: "/banner4.webp 1920w, /banner4.webp 800w",
    sizes: "(max-width: 768px) 800px, 1920px",
    
    alt: "Casa Karem - Colección Jean Paul Gaultier Le Male - Perfumería Premium",
    
    // Posicionamiento responsivo por breakpoint:
    // Mobile (< 640px): center 40% - Enfoca el contenido central (4 fragancias)
    //                   Oculta márgenes vacíos laterales de forma natural
    // Small (640-767px): center 42% - Ajuste intermedio
    // Tablet (768-1023px): center 45% - Más altura visible
    // Notebook (1024-1535px): center center - Centrado perfecto
    // Monitor 22"+ (≥ 1536px): center center - Centrado absoluto
    objectPositionClass: "object-[center_40%] sm:object-[center_42%] md:object-[center_45%] lg:object-center xl:object-center 2xl:object-center",
    
    // object-cover: Cubre todo el contenedor manteniendo proporción 16:9
    // Sin deformaciones, recorte inteligente en los bordes
    fitClass: "object-cover",
    
    // Interacción: Todo el banner y el botón CTA llevan a categoría PERFUMES
    hasButton: true,
    category: "PERFUMES",
    clickNavigatesToCategory: true,
    buttonText: "VER COLECCIÓN",
    
    // Posición del botón CTA - Centrado horizontalmente, desde bottom:
    // Posicionamiento progresivo para óptima visualización en cada viewport
    // Mobile: 8% desde abajo (evita quedar tapado en pantallas pequeñas)
    // SM: 10% desde abajo
    // MD: 12% desde abajo
    // LG: 10% desde abajo (notebooks pequeños 1024-1279px)
    // XL: 7% desde abajo (notebooks medianos 1280-1535px - específico para 1366x768 - SUBIDO)
    // 2XL: 16% desde abajo (monitores 22"+ 1536px+)
    buttonWrapperClass: "left-1/2 -translate-x-1/2 bottom-[8%] sm:bottom-[10%] md:bottom-[12%] lg:bottom-[10%] xl:bottom-[7%] 2xl:bottom-[16%]",
    
    // Estilo limpio, minimalista y elegante
    // Fondo blanco semi-transparente con glassmorphism
    // Tamaño compacto que no compite con la imagen
    buttonClass:
      "whitespace-nowrap rounded-md bg-white/95 backdrop-blur-sm border border-gray-200/50 px-3 py-1 sm:px-4 sm:py-1.5 md:px-5 md:py-1.5 lg:px-6 lg:py-2 text-[9px] sm:text-[10px] md:text-xs lg:text-xs font-semibold uppercase tracking-wide text-gray-900 shadow-lg transition-all hover:bg-white hover:shadow-xl hover:scale-[1.03] hover:border-gray-300 active:scale-[0.97] cursor-pointer",
  },
  {
    // ============================================================================
    // BANNER 6: JBL Audio Premium (bannerJBL.webp)
    // ============================================================================
    // Especificaciones técnicas COMPLETAS:
    // - Imagen: 1920x1080px (16:9) - bannerJBL.webp
    // - 100% Responsivo optimizado para móviles, notebooks, monitores 22"+
    // - Mobile: Altura mínima confortable (220-300px), enfoque en contenido central
    // - Notebook: Ancho completo sin scroll lateral, altura balanceada
    // - Monitor 22"+: Max-height controlado (500-600px), centrado perfecto
    // - Carga responsiva con srcset (800px móvil, 1920px desktop)
    // - Object-fit cover para mantener proporción sin deformación
    // - Clickeable 100% responsivo sin botón CTA
    // ============================================================================
    id: 6,
    src: "/bannerJBL.webp",
    
    // Carga responsiva optimizada:
    // - Mobile: versión 800px (peso reducido, carga rápida)
    // - Desktop: versión 1920px (calidad completa)
    srcSet: "/bannerJBL.webp 1920w, /bannerJBL.webp 800w",
    sizes: "(max-width: 768px) 800px, 1920px",
    
    alt: "Casa Karem - Audio Premium JBL - Tecnología de Sonido",
    
    // Posicionamiento responsivo progresivo por breakpoint:
    // Mobile (< 640px): center 38% - Enfoca contenido central (productos JBL)
    //                   Altura mínima garantiza legibilidad, oculta márgenes naturalmente
    // Small (640-767px): center 40% - Ajuste intermedio para tablets pequeños
    // Tablet (768-1023px): center 42% - Más contenido visible en vertical
    // Notebook (1024-1279px): center center - Centrado perfecto
    // Notebook L (1280-1535px): center center - Mantiene centrado
    // Monitor 22"+ (≥ 1536px): center center - Centrado absoluto con max-height
    objectPositionClass: "object-[center_38%] sm:object-[center_40%] md:object-[center_42%] lg:object-center xl:object-center 2xl:object-center",
    
    // object-cover: Cubre todo el contenedor manteniendo proporción 16:9
    // Sin deformaciones, recorte inteligente en bordes laterales en móvil
    // En desktop se ve completo centrado
    fitClass: "object-cover",
    
    // Interacción: Banner clickeable completo sin botón
    // Navega al catálogo general al hacer click
    hasButton: false,
    category: null, // null = navega al catálogo completo
    clickNavigatesToCategory: true,
  },
  {
    // ============================================================================
    // BANNER 7: iPhone Collection (banneriPhone.webp)
    // ============================================================================
    // Especificaciones técnicas COMPLETAS:
    // - Imagen: 1920x1080px (16:9) - banneriPhone.webp
    // - 100% Responsivo optimizado para móviles, notebooks, monitores 22"+
    // - Mobile: Altura mínima confortable (220-300px), enfoque en contenido central
    //           NO se achica a tira horizontal diminuta
    // - Notebook: Ancho completo sin scroll lateral, altura balanceada (1024-1440px)
    // - Monitor 22"+: Max-height controlado (500-600px), centrado perfecto (>1920px)
    // - Carga responsiva con srcset (800px móvil, 1920px desktop)
    // - Object-fit cover para mantener proporción sin deformación
    // - Clickeable 100% responsivo
    // ============================================================================
    id: 7,
    src: "/banneriPhone.webp",
    
    // Carga responsiva optimizada:
    // - Mobile: versión 800px (peso reducido, carga rápida en 3G/4G)
    // - Desktop: versión 1920px (calidad completa HD)
    srcSet: "/banneriPhone.webp 1920w, /banneriPhone.webp 800w",
    sizes: "(max-width: 768px) 800px, 1920px",
    
    alt: "Casa Karem - iPhone Collection - Tecnología Apple Premium",
    
    // Posicionamiento responsivo progresivo por breakpoint:
    // Mobile (< 640px): center 40% - Enfoca productos iPhone centrales
    //                   Oculta márgenes vacíos laterales de forma natural
    //                   Altura mínima garantiza legibilidad (no se ve diminuto)
    // Small (640-767px): center 42% - Ajuste intermedio para tablets pequeños
    // Tablet (768-1023px): center 45% - Más altura visible en vertical
    // Notebook (1024-1279px): center center - Centrado perfecto horizontal/vertical
    // Notebook L (1280-1535px): center center - Mantiene centrado
    // Monitor 22"+ (≥ 1536px): center center - Centrado absoluto con max-height
    objectPositionClass: "object-[center_40%] sm:object-[center_42%] md:object-[center_45%] lg:object-center xl:object-center 2xl:object-center",
    
    // object-cover: Cubre todo el contenedor manteniendo proporción 16:9
    // Sin deformaciones, recorte inteligente en bordes
    // Mantiene legibilidad en todos los dispositivos
    fitClass: "object-cover",
    
    // Interacción: Todo el banner clickeable
    // Navega al catálogo de tecnología/electrónica
    hasButton: false,
    category: null, // null = catálogo completo (o "TECNOLOGIA" si existe)
    clickNavigatesToCategory: true,
  },
];

export default function CatalogHero() {
  const [dynamicBanners, setDynamicBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Cargar banners dinámicos autogestionables; si no hay o falla, mantiene STATIC_BANNERS
  useEffect(() => {
    let mounted = true;
    getActiveBanners()
      .then((items) => {
        if (!mounted || !Array.isArray(items) || items.length === 0) return;
        setDynamicBanners(items);
        setCurrentIndex(0);
      })
      .catch(() => {
        // Fallback silencioso a banners estáticos
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeBanners = useMemo(() => {
    if (dynamicBanners.length === 0) return STATIC_BANNERS;

    const mappedDynamic = dynamicBanners.map((b) => {
      const desktopUrl = b.desktopImage?.url || b.mobileImage?.url;
      const mobileUrl = b.mobileImage?.url || b.desktopImage?.url;
      const hasButton = Boolean(b.buttonText && b.buttonText.trim());

      return {
        id: `dyn-${b.id}`,
        isDynamic: true,
        src: desktopUrl,
        mobileSrc: mobileUrl,
        hasCustomMobile: Boolean(b.mobileImage?.url),
        width: b.desktopImage?.width || 1920,
        height: b.desktopImage?.height || 600,
        alt: b.title || "Banner Casa Karem",
        objectPositionClass: "object-center",
        fitClass: "object-cover",
        hasButton,
        category: b.category || null,
        clickNavigatesToCategory: true,
        buttonText: b.buttonText || "",
        buttonWrapperClass: "left-1/2 -translate-x-1/2 bottom-[10%] md:bottom-[10%]",
        buttonClass:
          "whitespace-nowrap rounded-lg bg-[#E30613] px-4 py-1.5 sm:px-6 sm:py-2 md:px-8 md:py-3 text-xs md:text-base font-bold uppercase tracking-wider text-white shadow-xl transition-all hover:bg-[#C20510] hover:shadow-[0_10px_40px_rgba(227,6,19,0.5)] hover:scale-[1.03] active:scale-[0.98] cursor-pointer",
      };
    });

    // Combina los banners dinámicos activos con los estáticos existentes para conservar todo el carrusel
    return [...mappedDynamic, ...STATIC_BANNERS];
  }, [dynamicBanners]);

  const handleScrollToCatalog = () => {
    const el = document.getElementById("catalogo-completo");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCategoryClick = (category, e) => {
    e.stopPropagation();
    // Actualizar URL con la categoría o limpiar filtro para mostrar todo el catálogo
    if (category) {
      searchParams.set("category", category);
    } else {
      searchParams.delete("category");
    }
    setSearchParams(searchParams);
    // Scroll al catálogo
    setTimeout(() => {
      const el = document.getElementById("catalogo-completo");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  const goToPrevious = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? activeBanners.length - 1 : prev - 1));
    setIsAutoPlaying(false);
  };

  const goToNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === activeBanners.length - 1 ? 0 : prev + 1));
    setIsAutoPlaying(false);
  };

  const goToSlide = (index, e) => {
    e.stopPropagation();
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  // Auto-play cada 5 segundos (si hay más de 1 banner)
  useEffect(() => {
    if (!isAutoPlaying || activeBanners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= activeBanners.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, activeBanners.length]);

  const safeIndex = currentIndex < activeBanners.length ? currentIndex : 0;
  const currentBanner = activeBanners[safeIndex];
  const isFirstSlide = safeIndex === 0;

  return (
    <div
      onClick={(e) =>
        currentBanner.clickNavigatesToCategory
          ? handleCategoryClick(currentBanner.category, e)
          : handleScrollToCatalog()
      }
      className={`group relative flex w-full ${
        currentBanner.hasCustomMobile ? "aspect-square" : "aspect-[16/9]"
      } md:aspect-auto md:h-[580px] lg:h-[650px] xl:h-[700px] cursor-pointer flex-col justify-center overflow-hidden rounded-2xl shadow-sm ring-1 ring-border`}
    >
      {/* Banners con AnimatePresence para transiciones suaves */}
      <AnimatePresence mode="wait">
        {!currentBanner.isDynamic && currentBanner.id === 3 ? (
          /* Banner 3 estático con background-image para notebook */
          <motion.div
            key={currentBanner.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.02]"
            style={{
              backgroundImage: `url(${currentBanner.src})`,
              backgroundSize: "cover",
              backgroundPosition: "center 14%",
              backgroundRepeat: "no-repeat",
            }}
          />
        ) : (
          <motion.div
            key={currentBanner.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 h-full w-full"
          >
            <picture className="block h-full w-full">
              {currentBanner.mobileSrc && (
                <source media="(max-width: 767px)" srcSet={currentBanner.mobileSrc} />
              )}
              {!currentBanner.mobileSrc && currentBanner.srcSet && (
                <source srcSet={currentBanner.srcSet} sizes={currentBanner.sizes} />
              )}
              <img
                src={currentBanner.src}
                alt={currentBanner.alt}
                width={currentBanner.width || 1920}
                height={currentBanner.height || 1080}
                loading={isFirstSlide ? "eager" : "lazy"}
                fetchPriority={isFirstSlide ? "high" : "low"}
                decoding={isFirstSlide ? "sync" : "async"}
                className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.02] ${
                  currentBanner.fitClass || "object-cover"
                } ${currentBanner.objectPositionClass}`}
              />
            </picture>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay sutil */}
      <div className="absolute inset-0 bg-black/5 transition-colors duration-300 group-hover:bg-transparent" />

      {/* Botón CTA */}
      {currentBanner.hasButton && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div className={`absolute pointer-events-auto ${currentBanner.buttonWrapperClass}`}>
            <motion.button
              key={`btn-${currentBanner.id}`}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.45, ease: "easeOut" }}
              onClick={(e) => handleCategoryClick(currentBanner.category, e)}
              className={currentBanner.buttonClass}
            >
              {currentBanner.buttonText}
            </motion.button>
          </div>
        </div>
      )}

      {/* Botones de navegación (solo si hay más de 1 banner) */}
      {activeBanners.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 z-20 -translate-y-1/2 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110 active:scale-95 opacity-0 group-hover:opacity-100"
            aria-label="Banner anterior"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 z-20 -translate-y-1/2 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110 active:scale-95 opacity-0 group-hover:opacity-100"
            aria-label="Banner siguiente"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Indicadores de puntos */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {activeBanners.map((banner, index) => (
              <button
                key={banner.id}
                onClick={(e) => goToSlide(index, e)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  index === safeIndex
                    ? "w-8 bg-white"
                    : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
                aria-label={`Ir a banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

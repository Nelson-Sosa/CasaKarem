import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCurrency } from "../../context/CurrencyContext";
import { CURRENCIES } from "../../constants/currencies";

function CircularFlag({ Flag, className = "h-4 w-4" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/15 ${className}`}
    >
      <Flag className="h-full w-full scale-150" />
    </span>
  );
}

export default function CurrencySelector() {
  const { currency, currentCurrency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const ActiveFlag = currentCurrency.Flag;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Seleccionar moneda"
        className="flex h-8 md:h-9 items-center gap-1 sm:gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2 sm:px-2.5 text-xs font-semibold text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-100 cursor-pointer select-none"
      >
        <CircularFlag Flag={ActiveFlag} className="h-4 w-4" />
        <span className="text-[11px] sm:text-xs font-bold tracking-tight text-gray-800">
          {currentCurrency.code}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            role="listbox"
            aria-label="Monedas disponibles"
            className="absolute right-0 mt-2 w-44 origin-top-right rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl z-[70]"
          >
            {CURRENCIES.map((item) => {
              const isSelected = item.code === currency;
              const ItemFlag = item.Flag;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setCurrency(item.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-red-50/70 font-semibold text-[#E30613]"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CircularFlag Flag={ItemFlag} className="h-4 w-4" />
                    <span className="font-bold">{item.code}</span>
                    <span className={isSelected ? "text-[#E30613]/80" : "text-gray-500"}>
                      {item.name}
                    </span>
                    <span className={`text-[10px] font-medium ${isSelected ? "text-[#E30613]/70" : "text-gray-400"}`}>
                      {item.taxLabel}
                    </span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#E30613]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

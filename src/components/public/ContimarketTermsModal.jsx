import { useEffect, useId } from "react";
import { X, CreditCard, Sparkles, ShieldAlert } from "lucide-react";

export function BancoContinentalLogo({ className = "h-full w-auto" }) {
  const clipId = useId();
  return (
    <svg
      viewBox="0 0 156 44"
      className={className}
      role="img"
      aria-label="Banco Continental"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="127" cy="22" r="11.5" />
        </clipPath>
      </defs>
      <rect width="156" height="44" rx="6" fill="#153E7E" />
      <text
        x="61"
        y="27.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"
        fontWeight="600"
        fontSize="18.5"
        letterSpacing="-0.3"
      >
        continental
      </text>
      {/* Isotipo circular con 3 líneas horizontales blancas detrás y triángulo verde lima */}
      <g clipPath={`url(#${clipId})`}>
        <line x1="114" y1="16.5" x2="140" y2="16.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="114" y1="22" x2="140" y2="22" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="114" y1="27.5" x2="140" y2="27.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <polygon points="127,12 117.5,29.5 136.5,29.5" fill="#A4CE39" />
      </g>
      <circle cx="127" cy="22" r="12.2" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}

export function ContimarketBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 select-none shrink-0 ${className}`}
      aria-label="Contimarket"
    >
      {/* Isotipo SVG nítido 22x22 */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        className="h-[22px] w-[22px] shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="12" fill="#002B5C" />
        {/* Letra M estilizada como carrito de compras */}
        <path
          d="M 4.5 7.5 H 7.2 L 8.6 14.5 L 11.4 8.5 C 11.7 7.8 12.3 7.8 12.6 8.5 L 14.6 14.2 L 16.5 8.5 C 16.8 7.8 17.5 7.8 17.8 8.5 L 19 14.8"
          fill="none"
          stroke="#D4E600"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Ruedas del carrito */}
        <circle cx="9.6" cy="18.2" r="1.45" fill="#D4E600" />
        <circle cx="16.4" cy="18.2" r="1.45" fill="#D4E600" />
      </svg>

      {/* Texto nítido */}
      <span className="font-sans text-sm font-bold tracking-tight text-[#002B5C] leading-none">
        contimarket
      </span>
    </span>
  );
}

export default function ContimarketTermsModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contimarket-terms-title"
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header fijo */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 bg-slate-50/80 px-5 py-4 sm:px-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-8 items-center shrink-0">
                <BancoContinentalLogo />
              </div>
              <ContimarketBadge />
            </div>
            <h2
              id="contimarket-terms-title"
              className="text-base sm:text-lg font-bold text-gray-900 leading-snug"
            >
              Bases y Condiciones Promociones Contimarket
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-gray-500 ring-1 ring-gray-200 transition-colors hover:bg-gray-100 hover:text-gray-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5 text-xs sm:text-sm text-gray-700 leading-relaxed">
          {/* Sección 1 */}
          <section className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
            <h3 className="mb-2.5 flex items-center gap-2 text-sm sm:text-base font-bold text-[#153E7E]">
              <CreditCard className="h-4 w-4 shrink-0 text-[#153E7E]" />
              <span>Todos los días en Contimarket.</span>
            </h3>
            <ul className="space-y-1.5 pl-4 list-disc marker:text-[#153E7E]">
              <li>
                Hasta 12 cuotas sin intereses pagando con tarjetas de crédito Continental. Límite de compra mensual de hasta Gs. 50.000.000 por cuenta de tarjeta.
              </li>
              <li>
                Aplica únicamente para compras realizadas a través de Contimarket.com
              </li>
              <li>
                Vigente hasta el 31 de diciembre del 2026.
              </li>
            </ul>
          </section>

          {/* Sección 2 */}
          <section className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <h3 className="mb-2.5 flex items-center gap-2 text-sm sm:text-base font-bold text-emerald-800">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Días especiales Contimarket 25% de reintegro</span>
            </h3>
            <ul className="space-y-1.5 pl-4 list-disc marker:text-emerald-600">
              <li>
                Tenés 25% de reintegro en el extracto, durante los días especiales, el límite de compra mensual es de Gs. 1.000.000 por cuenta de tarjeta de crédito, y tenés un tope de reintegro mensual en el extracto de Gs. 250.000.
              </li>
              <li>
                Por ejemplo, como la promoción es de 25% de reintegro y el límite de compra es de Gs. 1.000.000, el reintegro máximo que podés recibir en el mes será de Gs. 250.000, independientemente de la cantidad de compras que realices dentro de ese período.
              </li>
            </ul>
          </section>

          {/* Sección 3 */}
          <section className="rounded-xl border border-gray-200/80 bg-gray-50/70 p-4">
            <h3 className="mb-2.5 flex items-center gap-2 text-sm sm:text-base font-bold text-gray-900">
              <ShieldAlert className="h-4 w-4 shrink-0 text-gray-600" />
              <span>Condiciones</span>
            </h3>
            <ul className="space-y-1.5 pl-4 list-disc marker:text-gray-400">
              <li>
                Beneficio exclusivo para compras de consumo personal o familiar, no aplica a compras con fines comerciales.
              </li>
              <li>
                Reintegros y cuotas no son válidos para compras realizadas con tarjetas de débito.
              </li>
              <li>
                No participan las tarjetas Pre-Pagas, Gourmet Card ni Cabal. No acumulable con otras promociones.
              </li>
              <li>
                El Banco Continental S.A.E.C.A. se reserva el derecho de modificar o dar por finalizada la continuidad de esta u otra promoción en cualquier momento, de manera unilateral, sin incurrir en reclamo alguno por parte del cliente.
              </li>
              <li>
                (Beneficio exclusivo para clientes del Banco Continental y para uso personal de los mismos).
              </li>
              <li>
                Para beneficiarse de la promoción, la factura del producto o servicio adquirido deberá ser emitida a nombre del titular o adicional de la tarjeta con la cual se abonó el pago.
              </li>
            </ul>
          </section>
        </div>

        {/* Footer fijo */}
        <div className="flex justify-end border-t border-gray-100 bg-gray-50/60 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#153E7E] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#102f61] active:scale-[0.98] cursor-pointer"
          >
            Entendido / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

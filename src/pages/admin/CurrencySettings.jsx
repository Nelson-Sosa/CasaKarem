import { useState, useEffect } from "react";
import { Coins, Save, RefreshCw, Info, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { getExchangeRates, updateExchangeRates, DEFAULT_EXCHANGE_RATES } from "../../services/settingsService";
import { useCurrency } from "../../context/CurrencyContext";
import { USFlag, ArgentinaFlag, BrazilFlag } from "../../components/ui/CountryFlags";

const CURRENCY_FIELDS = [
  {
    key: "USD",
    label: "Dólar (USD) en Guaraníes",
    short: "US$",
    Flag: USFlag,
  },
  {
    key: "ARS",
    label: "Peso Argentino (ARS) en Guaraníes",
    short: "ARS",
    Flag: ArgentinaFlag,
  },
  {
    key: "BRL",
    label: "Real Brasileño (BRL) en Guaraníes",
    short: "R$",
    Flag: BrazilFlag,
  },
];

export default function CurrencySettings() {
  const { refreshRates } = useCurrency();
  const [rates, setRates] = useState({
    USD: String(DEFAULT_EXCHANGE_RATES.USD),
    ARS: String(DEFAULT_EXCHANGE_RATES.ARS),
    BRL: String(DEFAULT_EXCHANGE_RATES.BRL),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getExchangeRates()
      .then((data) => {
        if (!active) return;
        setRates({
          USD: String(data.USD ?? DEFAULT_EXCHANGE_RATES.USD),
          ARS: String(data.ARS ?? DEFAULT_EXCHANGE_RATES.ARS),
          BRL: String(data.BRL ?? DEFAULT_EXCHANGE_RATES.BRL),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleChange(key, value) {
    setRates((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const parsed = {
      USD: Number(rates.USD),
      ARS: Number(rates.ARS),
      BRL: Number(rates.BRL),
    };

    if (
      !parsed.USD || parsed.USD <= 0 ||
      !parsed.ARS || parsed.ARS <= 0 ||
      !parsed.BRL || parsed.BRL <= 0
    ) {
      toast.error("Todas las cotizaciones deben ser números mayores a 0.");
      return;
    }

    setSaving(true);
    try {
      await updateExchangeRates(parsed);
      await refreshRates();
      toast.success("Cotizaciones guardadas correctamente.");
    } catch (err) {
      console.error("[CurrencySettings] Error al guardar cotizaciones:", err);
      toast.error("No se pudieron guardar las cotizaciones.");
    } finally {
      setSaving(false);
    }
  }

  const samplePYG = 150000;
  const previewUSD = Number(rates.USD) > 0 ? samplePYG / Number(rates.USD) : 0;
  const previewARS = Number(rates.ARS) > 0 ? Math.round(samplePYG / Number(rates.ARS)) : 0;
  const previewBRL = Number(rates.BRL) > 0 ? samplePYG / Number(rates.BRL) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-gray-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCF9F2] text-[#8F6820] ring-1 ring-[#B88B35]/30">
              <Coins className="h-5 w-5" />
            </span>
            Cotización de Monedas
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Define manualmente el valor en Guaraníes (PYG) de cada moneda extranjera para la tienda online.
          </p>
        </div>
      </div>

      {/* Nota informativa */}
      <div className="flex items-start gap-3 rounded-xl border border-[#B88B35]/30 bg-[#FCF9F2] p-4 text-sm text-[#6E4F15]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6820]" />
        <p>
          Todos los productos del catálogo se cargan y guardan exclusivamente en <strong>Guaraníes (PYG)</strong>.
          Cuando un cliente selecciona otra moneda en la tienda, el precio mostrado se calcula dividiendo el precio base en PYG por la tasa configurada aquí.
        </p>
      </div>

      {/* Formulario de tasas */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#8F6820]" />
            Cargando cotizaciones actuales...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {CURRENCY_FIELDS.map(({ key, label, Flag }) => (
                <div
                  key={key}
                  className="flex flex-col rounded-xl border border-gray-200 bg-gray-50/50 p-4 transition-colors focus-within:border-[#B88B35] focus-within:bg-white"
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <Flag className="h-5 w-7 rounded-[3px] ring-1 ring-black/15 shadow-2xs" />
                    <label htmlFor={`rate-${key}`} className="text-sm font-semibold text-gray-800">
                      {label}
                    </label>
                  </div>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                      Gs.
                    </span>
                    <input
                      id={`rate-${key}`}
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      value={rates[key]}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-base font-bold text-gray-900 outline-none transition-all focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/20"
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Vista previa rápida */}
            <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <RefreshCw className="h-3.5 w-3.5" />
                Ejemplo de conversión para un producto de Gs. 150.000
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="rounded-lg bg-white px-3 py-1.5 font-semibold text-gray-800 ring-1 ring-gray-200">
                  PYG: Gs. 150.000
                </span>
                <span className="rounded-lg bg-white px-3 py-1.5 font-semibold text-gray-800 ring-1 ring-gray-200">
                  USD: US$ {previewUSD.toLocaleString("es-PY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="rounded-lg bg-white px-3 py-1.5 font-semibold text-gray-800 ring-1 ring-gray-200">
                  BRL: R$ {previewBRL.toLocaleString("es-PY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="rounded-lg bg-white px-3 py-1.5 font-semibold text-gray-800 ring-1 ring-gray-200">
                  ARS: ARS {previewARS.toLocaleString("es-PY")}
                </span>
              </div>
            </div>

            {/* Botón guardar */}
            <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8C6010] via-[#B88B35] to-[#8C6010] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Guardar Cotizaciones
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

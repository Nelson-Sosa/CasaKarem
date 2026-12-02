import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { getExchangeRates, DEFAULT_EXCHANGE_RATES } from "../services/settingsService";
import { CURRENCIES, VALID_CURRENCY_CODES } from "../constants/currencies";

const CURRENCY_STORAGE_KEY = "casakarem_currency";

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      return saved && VALID_CURRENCY_CODES.has(saved) ? saved : "PYG";
    } catch {
      return "PYG";
    }
  });

  const [rates, setRates] = useState(DEFAULT_EXCHANGE_RATES);
  const [ratesLoaded, setRatesLoaded] = useState(false);

  const refreshRates = useCallback(async () => {
    try {
      const fetched = await getExchangeRates();
      setRates(fetched);
    } finally {
      setRatesLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshRates();
  }, [refreshRates]);

  const setCurrency = useCallback((code) => {
    if (!VALID_CURRENCY_CODES.has(code)) return;
    setCurrencyState(code);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const toPYG = useCallback(
    (amount, sourceCurrency = "PYG") => {
      const num = Number(amount);
      if (!num || isNaN(num)) return 0;
      if (sourceCurrency === "USD") {
        const usdRate = Number(rates?.USD) || DEFAULT_EXCHANGE_RATES.USD;
        return Math.round(num * usdRate);
      }
      return Math.round(num);
    },
    [rates]
  );

  const toUSD = useCallback(
    (amount, sourceCurrency = "PYG") => {
      const num = Number(amount);
      if (!num || isNaN(num)) return 0;
      if (sourceCurrency === "USD") return num;
      const usdRate = Number(rates?.USD) || DEFAULT_EXCHANGE_RATES.USD;
      return usdRate > 0 ? num / usdRate : 0;
    },
    [rates]
  );

  const formatProductPrice = useCallback(
    (amount, sourceCurrency = "PYG", overrideCurrency = null) => {
      if (amount === null || amount === undefined) return "—";
      const num = Number(amount);
      if (isNaN(num)) return "—";

      const target = overrideCurrency || currency;
      const usdRate = Number(rates?.USD) || DEFAULT_EXCHANGE_RATES.USD;
      const usdVal = sourceCurrency === "USD" ? num : usdRate > 0 ? num / usdRate : 0;

      if (target === "USD") {
        return `US$ ${usdVal.toLocaleString("es-PY", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }

      const pygVal = sourceCurrency === "PYG" ? num : Math.round(usdVal * usdRate);

      if (target === "PYG") {
        return `Gs. ${Math.round(pygVal).toLocaleString("es-PY")}`;
      }

      const rate = Number(rates?.[target]);
      if (!rate || rate <= 0) {
        return `Gs. ${Math.round(pygVal).toLocaleString("es-PY")}`;
      }

      const converted = usdVal * rate;

      if (target === "BRL") {
        return `R$ ${converted.toLocaleString("es-PY", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }

      if (target === "ARS") {
        return `ARS ${Math.round(converted).toLocaleString("es-PY")}`;
      }

      return `Gs. ${Math.round(pygVal).toLocaleString("es-PY")}`;
    },
    [currency, rates]
  );

  const formatPrice = useCallback(
    (valueInPYG, overrideCurrency = null) =>
      formatProductPrice(valueInPYG, "PYG", overrideCurrency),
    [formatProductPrice]
  );

  const currentCurrencyObj = useMemo(
    () => CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0],
    [currency]
  );

  const value = useMemo(
    () => ({
      currency,
      currentCurrency: currentCurrencyObj,
      setCurrency,
      rates,
      ratesLoaded,
      refreshRates,
      toPYG,
      toUSD,
      formatProductPrice,
      formatPrice,
    }),
    [
      currency,
      currentCurrencyObj,
      setCurrency,
      rates,
      ratesLoaded,
      refreshRates,
      toPYG,
      toUSD,
      formatProductPrice,
      formatPrice,
    ]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency debe utilizarse dentro de un CurrencyProvider");
  }
  return ctx;
}

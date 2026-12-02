import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { BRAND } from "../config/brand";
import { getCache, setCache, clearCache } from "../utils/memoryCache";

const SETTINGS_DOC = "settings";
const BUSINESS_DOC = "business";
const CACHE_KEY_SETTINGS = "business_settings";

export const DEFAULT_EXCHANGE_RATES = {
  USD: 6400,
  ARS: 1200,
  BRL: 5.8,
  rateMode: "fromUSD",
};

export async function getBusinessSettings() {
  const cached = getCache(CACHE_KEY_SETTINGS);
  if (cached) return cached;

  try {
    const snap = await getDoc(doc(db, SETTINGS_DOC, BUSINESS_DOC));
    if (snap.exists()) {
      const data = snap.data();
      const rawRates = data.exchangeRates || {};
      const isFromUSD = rawRates.rateMode === "fromUSD";
      const merged = {
        ...data,
        whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || data.whatsappNumber || "+595987158146",
        exchangeRates: isFromUSD
          ? {
              ...DEFAULT_EXCHANGE_RATES,
              ...rawRates,
            }
          : {
              ...DEFAULT_EXCHANGE_RATES,
              USD: Number(rawRates.USD) > 0 ? Number(rawRates.USD) : DEFAULT_EXCHANGE_RATES.USD,
            },
      };
      setCache(CACHE_KEY_SETTINGS, merged);
      return merged;
    }
  } catch {
    // Firestore read failed, fall through to defaults
  }
  const defaultSettings = {
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || "+595987158146",
    businessName: BRAND.name,
    exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
  };
  setCache(CACHE_KEY_SETTINGS, defaultSettings);
  return defaultSettings;
}

export async function getWhatsappNumber() {
  const settings = await getBusinessSettings();
  return settings.whatsappNumber || "";
}

export async function getExchangeRates() {
  const settings = await getBusinessSettings();
  return settings.exchangeRates || { ...DEFAULT_EXCHANGE_RATES };
}

export async function updateExchangeRates(rates) {
  const cleanRates = {
    USD: Number(rates.USD) || DEFAULT_EXCHANGE_RATES.USD,
    ARS: Number(rates.ARS) || DEFAULT_EXCHANGE_RATES.ARS,
    BRL: Number(rates.BRL) || DEFAULT_EXCHANGE_RATES.BRL,
    rateMode: "fromUSD",
  };

  await setDoc(
    doc(db, SETTINGS_DOC, BUSINESS_DOC),
    {
      exchangeRates: cleanRates,
      exchangeRatesUpdatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  clearCache(CACHE_KEY_SETTINGS);
  return cleanRates;
}

import { ParaguayFlag, ArgentinaFlag, BrazilFlag, USFlag } from "../components/ui/CountryFlags";

export const CURRENCIES = [
  { code: "PYG", name: "Guaraní", Flag: ParaguayFlag, taxLabel: "con IVA" },
  { code: "ARS", name: "Peso", Flag: ArgentinaFlag, taxLabel: "sin IVA" },
  { code: "BRL", name: "Real", Flag: BrazilFlag, taxLabel: "sin IVA" },
  { code: "USD", name: "Dólar", Flag: USFlag, taxLabel: "sin IVA" },
];

export const VALID_CURRENCY_CODES = new Set(CURRENCIES.map((c) => c.code));

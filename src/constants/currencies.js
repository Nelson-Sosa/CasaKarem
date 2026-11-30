import { ParaguayFlag, ArgentinaFlag, BrazilFlag, USFlag } from "../components/ui/CountryFlags";

export const CURRENCIES = [
  { code: "PYG", name: "Guaraní", Flag: ParaguayFlag },
  { code: "ARS", name: "Peso", Flag: ArgentinaFlag },
  { code: "BRL", name: "Real", Flag: BrazilFlag },
  { code: "USD", name: "Dólar", Flag: USFlag },
];

export const VALID_CURRENCY_CODES = new Set(CURRENCIES.map((c) => c.code));

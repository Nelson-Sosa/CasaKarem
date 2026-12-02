import {
  Pencil,
  EyeOff,
  Eye,
  Trash2,
  ImageOff,
  Search,
} from "lucide-react";
import ProductStatusBadge from "./ProductStatusBadge";
import StockBadge from "./StockBadge";
import { getThumbImage } from "../../lib/cloudinary";
import { useCurrency } from "../../context/CurrencyContext";

export default function ProductCard({ product, onEdit, onToggleStatus, onDelete, onViewDetail }) {
  const { formatProductPrice } = useCurrency();
  const mainImage = getThumbImage(product.images?.[0], 80);
  const isLowStock = product.stock <= product.minimumStock && product.stock > 0;
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="rounded-xl bg-white shadow-sm ring-1 ring-border transition-all hover:shadow-md">
      <div className="flex gap-4 p-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageOff className="h-6 w-6 text-gray-300" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-2">
            <p className="break-words text-sm font-semibold text-gray-800 [overflow-wrap:anywhere] flex-1 min-w-0">
              {product.name}
            </p>
            <ProductStatusBadge status={product.status} />
          </div>
          <p className="mt-0.5 truncate text-xs text-gray-500">{product.categoryName}</p>
          <div className="mt-2 flex items-center gap-3">
            {Number(product.salePrice) > 0 ? (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-800">
                  {formatProductPrice(product.salePrice, "USD", "USD")}
                </span>
                <span className="text-[10px] text-gray-500">
                  ≈ {formatProductPrice(product.salePrice, "USD", "PYG")}
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                Sin precio
              </span>
            )}
            <span
              className={`text-xs font-medium ${
                isOutOfStock
                  ? "text-red-500"
                  : isLowStock
                  ? "text-amber-500"
                  : "text-gray-500"
              }`}
            >
              Stock: {product.stock}
            </span>
            <StockBadge stock={product.stock} minimumStock={product.minimumStock} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 border-t border-border px-3 py-2">
        <button
          onClick={() => onViewDetail(product)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-sky-50 hover:text-sky-600"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Detalle</span>
        </button>
        <button
          onClick={() => onEdit(product)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-primary-light hover:text-primary"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Editar</span>
        </button>
        <button
          onClick={() => onToggleStatus(product)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-amber-50 hover:text-amber-600"
        >
          {product.status === "active" ? (
            <EyeOff className="h-3.5 w-3.5" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          <span className="hidden xs:inline">{product.status === "active" ? "Desactivar" : "Activar"}</span>
        </button>
        <button
          onClick={() => onDelete(product)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Eliminar</span>
        </button>
      </div>
    </div>
  );
}

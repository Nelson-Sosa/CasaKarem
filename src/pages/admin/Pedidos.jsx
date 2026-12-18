import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  ClipboardList,
  Search,
  Eye,
  X,
  Clock,
  Loader2,
  Package,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Truck,
  Ban,
  FileText,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Pencil,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import * as pedidoService from "../../services/pedidoService";
import * as clientService from "../../services/clientService";
import { getProducts } from "../../services/productService";
import { formatCurrency } from "../../utils/formatCurrency";
import { calculateDiscount } from "../../utils/calculateDiscount";
import PageContainer from "../../components/layout/PageContainer";
import EmptyState from "../../components/ui/EmptyState";
import StatCard from "../../components/ui/StatCard";
import ProductImage from "../../components/ui/ProductImage";
import { useAuth } from "../../context/AuthContext";
import { useProducts } from "../../hooks/useProducts";
import { useCurrency } from "../../context/CurrencyContext";
import { PEDIDO_STATUS, STATUS_CONFIG } from "../../constants/pedidoStatus";

const PAGE_SIZE = 20;

// ─────────────────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────────────────

// Componente para mostrar el total con la moneda original del pedido
function PedidoTotal({ pedido, formatProductPrice }) {
  const displayCurrency = pedido.currency || "PYG";
  
  // Pedidos antiguos sin campo currency se muestran en PYG
  if (displayCurrency === "PYG") {
    return (
      <span className="font-semibold text-gray-900">
        {formatCurrency(pedido.total)}
      </span>
    );
  }
  
  // Pedidos nuevos con moneda diferente a PYG
  return (
    <div className="flex flex-col">
      <span className="text-sm font-bold text-gray-900">
        {formatProductPrice(pedido.total, "USD", displayCurrency)}
      </span>
      <span className="text-xs text-gray-500">
        ≈ {formatCurrency(pedido.totalInPYG || pedido.total)}
      </span>
    </div>
  );
}

function formatDate(ts) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString("es-PY", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function formatDateShort(ts) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const today = new Date();
  const sameDay =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  return sameDay
    ? d.toLocaleTimeString("es-PY", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("es-PY", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function productsSummary(items) {
  if (!items || items.length === 0) return "Sin productos";
  const first = items[0].name;
  const rest = items.length - 1;
  return rest > 0 ? `${first} +${rest} más` : first;
}

function parseStockError(msg) {
  // Format: INSUFFICIENT_STOCK_AVAILABLE:Prod A(disponible:2,solicitado:5)|Prod B(...)
  if (!msg.includes("INSUFFICIENT_STOCK")) return null;
  const detail = msg.split(":").slice(1).join(":");
  return detail.split("|").map((part) => {
    const match = part.match(/^(.+?)\(disponible:(\d+),solicitado:(\d+)\)$/);
    if (!match) return { name: part, disponible: "?", solicitado: "?" };
    return { name: match[1], disponible: match[2], solicitado: match[3] };
  });
}

// ─────────────────────────────────────────────────────────────
//  Status Badge - uses shared config
// ─────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${cfg.color}`}>
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
//  Detail Modal
// ─────────────────────────────────────────────────────────────
function PedidoDetailModal({ pedido, onClose, onDelete, deleting, onUpdate, formatProductPrice }) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleStartEdit = () => {
    setEditedName(pedido.clientName || "");
    setIsEditingName(true);
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setEditedName("");
  };

  const handleSaveEdit = async () => {
    if (!editedName.trim()) {
      toast.error("El nombre del cliente no puede estar vacío");
      return;
    }

    setIsSaving(true);
    try {
      await pedidoService.updatePedidoClientName(pedido.id, editedName.trim());
      toast.success("Nombre del cliente actualizado");
      setIsEditingName(false);
      if (onUpdate) onUpdate(editedName.trim());
    } catch (error) {
      console.error("Error updating client name:", error);
      toast.error("Error al actualizar el nombre del cliente");
    } finally {
      setIsSaving(false);
    }
  };

  if (!pedido) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Detalle del pedido</h3>
            <p className="text-xs text-gray-400 mt-0.5">Creado: {formatDate(pedido.createdAt)}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500">Estado</p>
              <StatusBadge status={pedido.status} />
            </div>
            <div>
              <p className="text-gray-500">Cliente</p>
              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm focus:border-primary focus:outline-none"
                    autoFocus
                    disabled={isSaving}
                  />
                  <button
                    onClick={handleSaveEdit}
                    disabled={isSaving}
                    className="rounded p-1 text-green-600 hover:bg-green-50 disabled:opacity-50"
                    title="Guardar"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 disabled:opacity-50"
                    title="Cancelar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 group">
                  <p className="font-medium text-gray-800">{pedido.clientName || "Cliente general"}</p>
                  <button
                    onClick={handleStartEdit}
                    className="rounded p-0.5 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 transition-opacity"
                    title="Editar nombre"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            {pedido.saleOrderId && (
              <div>
                <p className="text-gray-500">Venta generada</p>
                <p className="font-medium text-gray-800 text-xs font-mono">{pedido.saleOrderId.slice(0, 8)}…</p>
              </div>
            )}
            {pedido.orderCode && (
              <div className="col-span-2">
                <p className="text-gray-500">Código de pedido</p>
                <p className="font-bold text-[#8F6820] text-base font-mono tracking-widest">{pedido.orderCode}</p>
              </div>
            )}
            {pedido.origin === "whatsapp_web" && (
              <div>
                <p className="text-gray-500">Origen</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-200">
                  📱 WhatsApp Web
                </span>
              </div>
            )}
          </div>

          {pedido.notes && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <p className="font-medium text-xs text-amber-600 mb-0.5">Notas</p>
              {pedido.notes}
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Productos</p>
            <div className="divide-y divide-gray-100 rounded-lg border border-border">
              {(pedido.items || []).map((item, idx) => {
                const orderCur = pedido.currency || "PYG";
                const itemSourceCur = item.currency || (orderCur === "PYG" ? "PYG" : "USD");
                return (
                  <div key={idx} className="flex items-center justify-between px-3 py-2.5 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} x{" "}
                        {orderCur === "PYG" && itemSourceCur === "PYG"
                          ? formatCurrency(item.unitPrice)
                          : formatProductPrice(item.unitPrice, itemSourceCur, orderCur)}
                      </p>
                    </div>
                    <p className="ml-3 shrink-0 font-medium text-gray-800">
                      {orderCur === "PYG" && itemSourceCur === "PYG"
                        ? formatCurrency(item.subtotal)
                        : formatProductPrice(item.subtotal, itemSourceCur, orderCur)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium">
                {pedido.currency && pedido.currency !== "PYG" ? (
                  <PedidoTotal pedido={{ ...pedido, total: pedido.subtotal }} formatProductPrice={formatProductPrice} />
                ) : (
                  formatCurrency(pedido.subtotal)
                )}
              </span>
            </div>
            {pedido.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">Descuento</span>
                <span className="font-medium text-danger">
                  -{pedido.currency && pedido.currency !== "PYG"
                    ? formatProductPrice(pedido.discount, "USD", pedido.currency)
                    : formatCurrency(pedido.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t pt-1.5">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-base font-bold text-gray-900">
                <PedidoTotal pedido={pedido} formatProductPrice={formatProductPrice} />
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-border px-6 py-3 flex gap-3">
          {pedido.status === "cancelled" && (
            <button
              onClick={() => onDelete(pedido.id)}
              disabled={deleting}
              className="flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
            >
              {deleting ? "Eliminando..." : "Eliminar pedido"}
            </button>
          )}
          <button onClick={onClose} disabled={deleting} className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-50 transition-colors">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  Confirm Delivery Modal
// ─────────────────────────────────────────────────────────────
function DeliverConfirmModal({ pedido, onConfirm, onClose, delivering, formatProductPrice }) {
  const [stockErrors, setStockErrors] = useState(null);

  if (!pedido) return null;

  function handleConfirm() {
    setStockErrors(null);
    onConfirm(null, (err) => {
      const errors = parseStockError(err?.message || "");
      if (errors) setStockErrors(errors);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={!delivering ? onClose : undefined} />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <Truck className="h-7 w-7 text-emerald-600" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-gray-800">Confirmar entrega</h3>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            Esta acción descontará el stock definitivamente.
          </p>
        </div>

        <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-sm">
          <p className="font-medium text-gray-700">{productsSummary(pedido.items)}</p>
          <p className="mt-1 text-base font-bold text-gray-900">
            <PedidoTotal pedido={pedido} formatProductPrice={formatProductPrice} />
          </p>
          {pedido.clientName && (
            <p className="mt-0.5 text-xs text-gray-500">Cliente: {pedido.clientName}</p>
          )}
        </div>

        {/* Stock validation errors */}
        {stockErrors && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-danger shrink-0" />
              <p className="font-semibold text-danger">Stock insuficiente</p>
            </div>
            <ul className="space-y-1">
              {stockErrors.map((e, i) => (
                <li key={i} className="text-xs text-danger">
                  <span className="font-medium">{e.name}</span>: disponible {e.disponible}, solicitado {e.solicitado}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-red-400">Ajustá el inventario antes de marcar como entregado.</p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={delivering}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={delivering}
            className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {delivering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Procesando…
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Confirmar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  Cancel Confirm Dialog
// ─────────────────────────────────────────────────────────────
function CancelConfirmDialog({ pedido, onConfirm, onClose, cancelling, formatProductPrice }) {
  if (!pedido) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger/10">
            <AlertTriangle className="h-7 w-7 text-danger" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-gray-800">Cancelar pedido</h3>
          <p className="mt-2 text-sm text-gray-600 leading-relaxed">
            El stock reservado de los productos será liberado.
          </p>
          <p className="mt-1 font-semibold text-gray-800">
            <PedidoTotal pedido={pedido} formatProductPrice={formatProductPrice} />
          </p>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={cancelling}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Volver
          </button>
          <button
            onClick={onConfirm}
            disabled={cancelling}
            className="flex-1 rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
            {cancelling ? "Cancelando…" : "Sí, cancelar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  Create Pedido Modal
// ─────────────────────────────────────────────────────────────
function CreatePedidoModal({ onClose, onCreated, userId }) {
  const { products } = useProducts();
  const { formatProductPrice, toPYG, toUSD, rates } = useCurrency();
  const [orderCurrency, setOrderCurrency] = useState("PYG");
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [discountType, setDiscountType] = useState("none");
  const [discountValue, setDiscountValue] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stockError, setStockError] = useState(null);

  const CURRENCY_OPTIONS = [
    { code: "PYG", label: "Guaraníes (Gs.)", symbol: "Gs." },
    { code: "USD", label: "Dólares (US$)", symbol: "US$" },
    { code: "ARS", label: "Pesos Arg. (ARS)", symbol: "ARS" },
    { code: "BRL", label: "Reales (R$)", symbol: "R$" },
  ];

  const activeCurrencyMeta =
    CURRENCY_OPTIONS.find((c) => c.code === orderCurrency) || CURRENCY_OPTIONS[0];

  function getEffectiveProductPrice(product) {
    const basePrice = Number(product.salePrice) || 0;
    const offerPrice = Number(product.offerPrice) || 0;
    const hasOffer =
      basePrice > 0 && Boolean(product.isOnSale) && offerPrice > 0 && offerPrice < basePrice;
    return hasOffer ? offerPrice : basePrice;
  }

  function formatInOrderCurrency(amountInOrderCurrency) {
    const num = Number(amountInOrderCurrency) || 0;
    if (orderCurrency === "PYG") {
      return `Gs. ${Math.round(num).toLocaleString("es-PY")}`;
    }
    if (orderCurrency === "USD") {
      return `US$ ${num.toLocaleString("es-PY", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
    if (orderCurrency === "BRL") {
      return `R$ ${num.toLocaleString("es-PY", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
    return `ARS ${Math.round(num).toLocaleString("es-PY")}`;
  }

  function toOrderCurrencyAmount(amount, sourceCurrency = "USD") {
    const usdVal = toUSD(amount, sourceCurrency);
    if (orderCurrency === "USD") return usdVal;
    if (orderCurrency === "PYG") return toPYG(amount, sourceCurrency);
    const rate = Number(rates?.[orderCurrency]) || 1;
    const converted = usdVal * rate;
    return orderCurrency === "ARS" ? Math.round(converted) : converted;
  }

  useEffect(() => {
    clientService.getClients().then(setClients).catch(() => {});
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "active"),
    [products],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return activeProducts;
    const q = search.toLowerCase();
    return activeProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.sku || "").toLowerCase().includes(q),
    );
  }, [activeProducts, search]);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const stockDisponible = product.stock - (product.stockReservado ?? 0);
        if (existing.quantity >= stockDisponible) {
          toast.error(`Stock disponible: ${stockDisponible}`);
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      const stockDisponible = product.stock - (product.stockReservado ?? 0);
      if (stockDisponible <= 0) {
        toast.error(`Sin stock disponible para "${product.name}"`);
        return prev;
      }
      const unitPrice = getEffectiveProductPrice(product);
      const priceCurrency = product.priceCurrency || "USD";
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku || "",
          unitPrice,
          priceCurrency,
          quantity: 1,
          maxDisponible: stockDisponible,
          subtotal: unitPrice,
        },
      ];
    });
  }

  function updateQty(productId, delta) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (next > item.maxDisponible) {
            toast.error(`Disponible: ${item.maxDisponible}`);
            return item;
          }
          return { ...item, quantity: next, subtotal: item.unitPrice * next };
        })
        .filter(Boolean),
    );
  }

  const subtotal = cart.reduce(
    (s, i) => s + toOrderCurrencyAmount(i.unitPrice, i.priceCurrency || "USD") * i.quantity,
    0,
  );
  const discount = useMemo(
    () => calculateDiscount(subtotal, discountType, discountValue),
    [subtotal, discountType, discountValue]
  );
  const total = Math.max(0, subtotal - discount);

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  async function handleSubmit() {
    if (cart.length === 0) { toast.error("Agregá productos al pedido"); return; }
    setSubmitting(true);
    setStockError(null);
    try {
      const usdRate = Number(rates?.USD) || 6400;
      const orderRate = Number(rates?.[orderCurrency]) || 1;
      const totalInUSD =
        orderCurrency === "USD"
          ? total
          : orderCurrency === "PYG"
          ? usdRate > 0
            ? total / usdRate
            : 0
          : orderRate > 0
          ? total / orderRate
          : 0;
      const totalInPYG =
        orderCurrency === "PYG" ? Math.round(total) : Math.round(totalInUSD * usdRate);
      const subtotalInUSD = cart.reduce(
        (s, i) => s + toUSD(i.unitPrice, i.priceCurrency || "USD") * i.quantity,
        0,
      );

      const discountInUSD =
        orderCurrency === "USD"
          ? discount
          : orderCurrency === "PYG"
          ? usdRate > 0
            ? discount / usdRate
            : 0
          : orderRate > 0
          ? discount / orderRate
          : 0;

      await pedidoService.createPedido({
        items: cart.map(({ productId, name, sku, unitPrice, priceCurrency, quantity }) => {
          const itemUnitPrice =
            orderCurrency === "PYG"
              ? Math.round(toPYG(unitPrice, priceCurrency || "USD"))
              : toUSD(unitPrice, priceCurrency || "USD");
          return {
            productId,
            name,
            sku,
            unitPrice: itemUnitPrice,
            currency: orderCurrency === "PYG" ? "PYG" : "USD",
            quantity,
            subtotal: itemUnitPrice * quantity,
          };
        }),
        subtotal: orderCurrency === "PYG" ? Math.round(subtotal) : Number(subtotalInUSD.toFixed(4)),
        discountType: discountType === "none" ? null : discountType,
        discountValue: discountType === "none" ? 0 : parseFloat(discountValue) || 0,
        discount: orderCurrency === "PYG" ? Math.round(discount) : Number(discountInUSD.toFixed(4)),
        total: orderCurrency === "PYG" ? Math.round(total) : Number(totalInUSD.toFixed(4)),
        currency: orderCurrency,
        totalInPYG,
        exchangeRate: orderCurrency !== "PYG" ? (Number(rates?.[orderCurrency]) || null) : null,
        paymentMethod: null,
        clientId: selectedClientId || null,
        clientName: selectedClient?.name || null,
        notes: notes || null,
        userId,
      });
      toast.success("Pedido creado y stock reservado ✓");
      onCreated();
    } catch (err) {
      const msg = err?.message || "";
      if (msg.startsWith("INSUFFICIENT_STOCK_AVAILABLE:")) {
        const errors = parseStockError(msg);
        setStockError(errors);
      } else {
        toast.error("Error al crear el pedido");
        console.error(err);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex w-full max-w-4xl max-h-[90vh] flex-col rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-gray-800">Nuevo pedido</h3>
          <div className="flex items-center gap-2.5">
            <label htmlFor="order-currency" className="text-xs font-medium text-gray-500">
              Moneda:
            </label>
            <select
              id="order-currency"
              value={orderCurrency}
              onChange={(e) => setOrderCurrency(e.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-800 focus:border-primary focus:outline-none"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col md:flex-row overflow-y-auto md:overflow-hidden md:min-h-0">
          {/* Product selector */}
          <div className="flex flex-col border-b md:border-r md:border-b-0 border-border min-w-0 max-h-[220px] md:max-h-none w-full md:w-44 lg:flex-1 lg:w-auto">
            <div className="p-3 border-b border-border shrink-0">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar producto…"
                  className="w-full rounded-lg border border-gray-200 py-2 pl-8 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filtered.map((p) => {
                const disponible = p.stock - (p.stockReservado ?? 0);
                const isOut = disponible <= 0;
                const inCart = cart.find((i) => i.productId === p.id);
                const thumbImage = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : null;
                return (
                  <button
                    key={p.id}
                    onClick={() => !isOut && addToCart(p)}
                    disabled={isOut}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
                      isOut
                        ? "cursor-not-allowed border-gray-100 bg-gray-50 opacity-50"
                        : inCart
                        ? "border-primary bg-primary-light/10"
                        : "border-gray-100 bg-white hover:border-primary/30"
                    }`}
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-0.5">
                      <ProductImage
                        image={thumbImage}
                        type="thumb"
                        thumbSize={48}
                        alt={p.name}
                        className="h-full w-full object-contain"
                        wrapperClassName="h-full w-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 leading-snug break-words">{p.name}</p>
                      <p className="mt-0.5 text-xs text-primary font-semibold">
                        {formatProductPrice(
                          getEffectiveProductPrice(p),
                          p.priceCurrency || "USD",
                          orderCurrency
                        )}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-medium ${isOut ? "text-red-500" : disponible <= (p.minimumStock || 5) ? "text-amber-500" : "text-gray-500"}`}>
                        {isOut ? "Sin stock" : `Disp: ${disponible}`}
                      </p>
                      {inCart && (
                        <span className="text-[10px] font-semibold text-primary">{inCart.quantity} en pedido</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right panel */}
          <div className="w-full md:flex-1 lg:w-72 flex flex-col shrink-0">
            <div className="flex flex-col flex-1 min-h-0 md:overflow-hidden lg:overflow-y-auto">
              {/* Cart items */}
              <div className="p-4 space-y-3 md:flex-1 md:min-h-0 md:overflow-y-auto lg:flex-none lg:overflow-visible">
                {cart.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">Seleccioná productos</p>
                ) : (
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div key={item.productId} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2.5 py-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-800 leading-snug break-words">{item.name}</p>
                          <p className="text-xs text-gray-400">
                            {formatProductPrice(
                              item.unitPrice,
                              item.priceCurrency || "USD",
                              orderCurrency
                            )}{" "}
                            c/u
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => updateQty(item.productId, -1)} className="h-6 w-6 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-white">
                            <span className="text-sm leading-none">−</span>
                          </button>
                          <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                          <button onClick={() => updateQty(item.productId, 1)} className="h-6 w-6 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-white">
                            <span className="text-sm leading-none">+</span>
                          </button>
                          <button onClick={() => setCart((p) => p.filter((i) => i.productId !== item.productId))} className="ml-1 h-6 w-6 rounded flex items-center justify-center text-gray-300 hover:text-danger">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form elements */}
              <div className="p-4 pt-0 md:pt-4 md:border-t md:border-border shrink-0 lg:border-t-0 lg:pt-0">
                <div className="flex flex-col space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:flex lg:flex-col lg:space-y-3 lg:gap-0">
                  {/* Client */}
                  <div>
                    <label className="text-xs font-medium text-gray-500">Cliente</label>
                    <select
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-primary focus:outline-none"
                    >
                      <option value="">Cliente general</option>
                      {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  {/* Discount */}
                  <div>
                    <label className="text-xs font-medium text-gray-500">Descuento</label>
                    <div className="mt-1 flex gap-2">
                      <select
                        value={discountType}
                        onChange={(e) => setDiscountType(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:border-primary focus:outline-none"
                      >
                        <option value="none">Sin desc.</option>
                        <option value="percentage">%</option>
                        <option value="fixed">Fijo</option>
                      </select>
                      {discountType !== "none" && (
                        <div className="relative flex-1">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            placeholder={discountType === "percentage" ? "Ej: 10" : "Ej: 5000"}
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 pr-8 text-sm text-gray-800 focus:border-primary focus:outline-none"
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                            {discountType === "percentage" ? "%" : activeCurrencyMeta.symbol}
                          </span>
                        </div>
                      )}
                    </div>
                    {discount > 0 && (
                      <p className="mt-1 text-xs text-emerald-600">
                        Descuento: -{formatInOrderCurrency(discount)}
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="text-xs font-medium text-gray-500">Notas (opcional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder="Ej: Entregar a las 18hs, piso 3…"
                      className="mt-1 w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>

                  {/* Stock error */}
                  {stockError && (
                    <div className="md:col-span-2 lg:col-span-1 rounded-lg bg-red-50 px-3 py-2.5">
                      <p className="text-xs font-semibold text-danger mb-1 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> Stock insuficiente
                      </p>
                      {stockError.map((e, i) => (
                        <p key={i} className="text-xs text-danger">
                          <span className="font-medium">{e.name}</span>: disponible {e.disponible}, pedido {e.solicitado}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-border p-4 space-y-3 shrink-0">
              <div className="rounded-lg bg-gray-50 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="text-gray-800 font-medium">{formatInOrderCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Descuento</span>
                    <span className="text-danger font-medium">-{formatInOrderCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-gray-200 pt-1.5">
                  <span className="text-base font-bold text-gray-800">Total</span>
                  <span className="text-lg font-bold text-primary">{formatInOrderCurrency(total)}</span>
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting || cart.length === 0}
                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creando…</> : <><ClipboardList className="h-4 w-4" /> Crear pedido</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  Main Page
// ─────────────────────────────────────────────────────────────
export default function Pedidos() {
  const { user } = useAuth();
  const { formatProductPrice } = useCurrency();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [summary, setSummary] = useState(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  
  // Nuevos filtros de la Etapa 1
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedPedido, setSelectedPedido] = useState(null);
  const [deliverTarget, setDeliverTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [creating, setCreating] = useState(false);

  const [delivering, setDelivering] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // ─────────────────────────────────────────────────────────────
  // Real-time subscriptions
  // ─────────────────────────────────────────────────────────────
  
  // Subscribe to pedidos list in real-time
  useEffect(() => {
    setLoading(true);
    setRealtimeConnected(false);

    const unsubscribe = pedidoService.subscribeToPedidos({
      statusFilter,
      dateFrom: dateFrom ? new Date(dateFrom) : null,
      dateTo: dateTo ? new Date(dateTo + "T23:59:59.999") : null,
      pageSize: 200, // Aumentado para soportar más pedidos
      onUpdate: (newPedidos) => {
        setPedidos(newPedidos);
        setTotalCount(newPedidos.length);
        setLoading(false);
        setRealtimeConnected(true);
      },
      onError: (err) => {
        console.error("Error en listener de pedidos:", err);
        const msg = err?.message || "";
        if (msg.includes("requires an index")) {
          toast.error("Se necesita crear un índice en Firebase. Revisá la consola del navegador.", { duration: 8000 });
        } else {
          toast.error("Error al cargar los pedidos en tiempo real");
        }
        setLoading(false);
        setRealtimeConnected(false);
      }
    });

    // Cleanup: unsubscribe when filters change or component unmounts
    return () => unsubscribe();
  }, [statusFilter, dateFrom, dateTo]);

  const prevPendingRef = useRef(null);

  // Subscribe to summary in real-time
  useEffect(() => {
    const unsubscribe = pedidoService.subscribeToPedidosSummary({
      onUpdate: (newSummary) => {
        if (prevPendingRef.current !== null && newSummary.pending > prevPendingRef.current) {
          toast.success("Nuevo pedido recibido", {
            icon: "📦",
            duration: 4000,
          });
        }
        prevPendingRef.current = newSummary.pending;
        setSummary(newSummary);
      },
      onError: (err) => {
        console.error("Error en listener de resumen:", err);
      }
    });

    return () => unsubscribe();
  }, []);

  // Reset página cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFrom, dateTo, searchQuery]);

  // Búsqueda y filtrado en cliente
  const filteredPedidos = useMemo(() => {
    let result = pedidos;
    
    // Primero filtrar por estado (si no es "all")
    if (statusFilter !== "all") {
      result = result.filter((p) => p.status === statusFilter);
    }
    
    // Luego filtrar por búsqueda de texto
    if (searchQuery.trim()) {
      const queryLower = searchQuery.trim().toLowerCase();
      result = result.filter(pedido => {
        // Buscar en nombre de cliente
        if (pedido.clientName && pedido.clientName.toLowerCase().includes(queryLower)) {
          return true;
        }
        // Buscar en código de pedido (#CK-XXXX)
        if (pedido.orderCode && pedido.orderCode.toLowerCase().includes(queryLower)) {
          return true;
        }
        // Buscar en ID de pedido (primeros caracteres)
        if (pedido.id.toLowerCase().includes(queryLower)) {
          return true;
        }
        return false;
      });
    }
    
    return result;
  }, [pedidos, statusFilter, searchQuery]);

  // Calcular paginación
  const totalPages = Math.ceil(filteredPedidos.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedPedidos = filteredPedidos.slice(startIndex, endIndex);
  
  // Generar números de página para mostrar
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    
    return pages;
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    
    // Scroll suave al inicio de la sección
    setTimeout(() => {
      const pedidosSection = document.querySelector('[data-pedidos-list]');
      if (pedidosSection) {
        pedidosSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  // Manual refresh function (maintained for compatibility, but not needed with real-time)
  function refresh() {
    // With real-time, this is essentially a no-op
    // The data is already up to date
    toast.success("Datos actualizados en tiempo real", { duration: 2000 });
  }

  function handleClearFilters() {
    setDateFrom("");
    setDateTo("");
    setSearchQuery("");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  async function handleStatusChange(pedido, newStatus) {
    try {
      await pedidoService.updatePedidoStatus(pedido.id, newStatus, { userId: user?.uid });
      setPedidos((prev) =>
        prev.map((p) => p.id === pedido.id ? { ...p, status: newStatus } : p),
      );
      toast.success(newStatus === "in_progress" ? "Pedido en preparación" : "Estado actualizado");
      loadSummary();
    } catch (err) {
      toast.error("Error al actualizar el estado");
    }
  }

  async function handleDeliver(paymentMethod, onError) {
    if (!deliverTarget) return;
    setDelivering(true);
    try {
      await pedidoService.updatePedidoStatus(deliverTarget.id, "delivered", {
        paymentMethod: null,
        userId: user?.uid,
      });
      toast.success("Pedido entregado ✓ — Venta registrada correctamente");
      setPedidos((prev) =>
        prev.map((p) => p.id === deliverTarget.id ? { ...p, status: "delivered", paymentMethod: null } : p),
      );
      setDeliverTarget(null);
      loadSummary();
    } catch (err) {
      const msg = err?.message || "";
      if (msg.includes("INSUFFICIENT_STOCK")) {
        onError(err);
      } else {
        toast.error("Error al procesar la entrega");
        console.error(err);
      }
    } finally {
      setDelivering(false);
    }
  }

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await pedidoService.updatePedidoStatus(cancelTarget.id, "cancelled", { userId: user?.uid });
      toast.success("Pedido cancelado — stock liberado");
      setPedidos((prev) =>
        prev.map((p) => p.id === cancelTarget.id ? { ...p, status: "cancelled" } : p)
      );
      setCancelTarget(null);
      loadSummary();
    } catch (err) {
      toast.error("Error al cancelar el pedido");
      console.error(err);
    } finally {
      setCancelling(false);
    }
  }

  async function handleDelete(id) {
    setDeleting(true);
    try {
      await pedidoService.deletePedido(id);
      toast.success("Pedido eliminado permanentemente");
      setPedidos((prev) => prev.filter((p) => p.id !== id));
      setSelectedPedido(null);
    } catch (err) {
      toast.error(err.message === "ONLY_CANCELLED_CAN_BE_DELETED" ? "Solo se pueden eliminar pedidos cancelados" : "Error al eliminar el pedido");
      console.error(err);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageContainer title="Pedidos" description="Gestión de pedidos con reserva de stock">
      {/* Summary stats - 4 cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          icon={Clock}
          title="Pendientes"
          value={summary?.pending ?? "—"}
          kind="number"
        />
        <StatCard
          icon={Loader2}
          title="En preparación"
          value={summary?.inProgress ?? "—"}
          kind="number"
        />
        <StatCard
          icon={CheckCircle2}
          title="Entregados"
          value={summary?.delivered ?? "—"}
          kind="number"
        />
        <StatCard
          icon={ClipboardList}
          title="Activos total"
          value={summary?.total ?? "—"}
          kind="number"
        />
        <div className="flex items-center justify-end">
          <div className="flex gap-2">
            {/* Real-time connection indicator */}
            {realtimeConnected && (
              <div className="flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="hidden sm:inline">Tiempo real</span>
              </div>
            )}
            <button
              onClick={refresh}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              title="Los datos se actualizan automáticamente en tiempo real"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button
              onClick={() => setCreating(true)}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              <Plus className="h-4 w-4" />
              Nuevo
            </button>
          </div>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[
          { value: "all", label: "Todos" },
          { value: "pending", label: "Pendientes" },
          { value: "in_progress", label: "En preparación" },
          { value: "delivered", label: "Entregados" },
          { value: "cancelled", label: "Cancelados" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === tab.value
                ? "bg-primary text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-primary/40"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Nuevos filtros de fecha y búsqueda */}
      <div className="mb-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-border">
        <div className="flex flex-wrap items-end gap-4">
          {/* Filtro de fechas */}
          <div className="flex-1 min-w-[200px]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-500">
                  Desde
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-500">
                  Hasta
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          {/* Búsqueda por cliente o ID */}
          <div className="flex-1 min-w-[250px]">
            <label className="mb-1 block text-xs font-semibold text-gray-500">
              Buscar cliente o número de pedido
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Nombre de cliente o ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Aplicar filtros
            </button>
            {(dateFrom || dateTo || searchQuery || statusFilter !== "all") && (
              <button
                onClick={handleClearFilters}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-border lg:block" data-pedidos-list>
        {loading && pedidos.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : filteredPedidos.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No hay pedidos"
            description="Los pedidos que crees aparecerían acá"
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-gray-50/50">
                    {["Fecha", "Productos", "Cliente", "Total", "Estado", "Acciones"].map((h) => (
                      <th key={h} className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedPedidos.map((pedido) => {
                    const isActive = pedido.status === "pending" || pedido.status === "in_progress";
                    const isPending = pedido.status === "pending";
                    return (
                      <tr key={pedido.id} className="transition-colors hover:bg-gray-50/50">
                        <td className="whitespace-nowrap px-4 py-3 text-gray-600 text-xs">{formatDate(pedido.createdAt)}</td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-gray-800" title={pedido.items?.map((i) => i.name).join(", ")}>
                          {productsSummary(pedido.items)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                          {pedido.clientName || <span className="text-gray-400">General</span>}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <PedidoTotal pedido={pedido} formatProductPrice={formatProductPrice} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={pedido.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setSelectedPedido(pedido)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-light hover:text-primary"
                            title="Ver detalle"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {isPending && (
                            <button
                              onClick={() => handleStatusChange(pedido, "in_progress")}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                              title="Pasar a En preparación"
                            >
                              <Loader2 className="h-4 w-4" />
                            </button>
                          )}
                          {isActive && (
                            <button
                              onClick={() => setDeliverTarget(pedido)}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600"
                              title="Marcar como entregado"
                            >
                              <Truck className="h-4 w-4" />
                            </button>
                          )}
                          {isActive && (
                            <button
                              onClick={() => setCancelTarget(pedido)}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-danger/10 hover:text-danger"
                              title="Cancelar pedido"
                            >
                              <Ban className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

            {/* Paginación Desktop */}
            {totalPages > 1 && (
              <div className="border-t border-border px-6 py-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                  {/* Información de rango actual */}
                  <p className="text-sm text-gray-600">
                    Mostrando <span className="font-semibold text-gray-900">{startIndex + 1}</span> a{" "}
                    <span className="font-semibold text-gray-900">{Math.min(endIndex, filteredPedidos.length)}</span> de{" "}
                    <span className="font-semibold text-gray-900">{filteredPedidos.length}</span> pedidos
                  </p>

                  {/* Controles de paginación */}
                  <div className="flex items-center gap-2">
                    {/* Botón Anterior */}
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-primary/60 hover:bg-primary-light/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
                      aria-label="Página anterior"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Anterior</span>
                    </button>

                    {/* Números de página */}
                    <div className="flex items-center gap-1">
                      {getPageNumbers().map((page, index) => {
                        if (page === '...') {
                          return (
                            <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                              ...
                            </span>
                          );
                        }

                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`min-w-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                              currentPage === page
                                ? "bg-primary text-white shadow-sm ring-1 ring-primary"
                                : "border border-gray-200 bg-white text-gray-700 hover:border-primary/60 hover:bg-primary-light/30"
                            }`}
                            aria-label={`Ir a página ${page}`}
                            aria-current={currentPage === page ? "page" : undefined}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>

                    {/* Botón Siguiente */}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-primary/60 hover:bg-primary-light/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
                      aria-label="Página siguiente"
                    >
                      <span className="hidden sm:inline">Siguiente</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 lg:hidden" data-pedidos-list>
        {loading && pedidos.length === 0 ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : filteredPedidos.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No hay pedidos" description="Creá tu primer pedido" />
        ) : (
          <>
            {paginatedPedidos.map((pedido) => {
              const isActive = pedido.status === "pending" || pedido.status === "in_progress";
              const isPending = pedido.status === "pending";
              return (
                <div key={pedido.id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-border">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <PedidoTotal pedido={pedido} formatProductPrice={formatProductPrice} />
                        <StatusBadge status={pedido.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">{formatDateShort(pedido.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button onClick={() => setSelectedPedido(pedido)} className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-light hover:text-primary">
                        <Eye className="h-4 w-4" />
                      </button>
                      {isPending && (
                        <button onClick={() => handleStatusChange(pedido, "in_progress")} className="rounded-lg p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600">
                          <Loader2 className="h-4 w-4" />
                        </button>
                      )}
                      {isActive && (
                        <button onClick={() => setDeliverTarget(pedido)} className="rounded-lg p-1.5 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600">
                          <Truck className="h-4 w-4" />
                        </button>
                      )}
                      {isActive && (
                        <button onClick={() => setCancelTarget(pedido)} className="rounded-lg p-1.5 text-gray-400 hover:bg-danger/10 hover:text-danger">
                          <Ban className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Package className="h-3.5 w-3.5 text-gray-400" />
                      {pedido.items?.length || 0} producto{(pedido.items?.length || 0) !== 1 ? "s" : ""}
                    </span>
                    <span>{pedido.clientName || "General"}</span>
                  </div>
                {pedido.items?.length > 0 && (
                  <p className="mt-1 text-xs text-gray-500 truncate">{productsSummary(pedido.items)}</p>
                )}
              </div>
            );
          })}

          {/* Paginación Mobile */}
          {totalPages > 1 && (
            <div className="mt-6 flex flex-col items-center gap-3">
              {/* Información de rango actual */}
              <p className="text-sm text-gray-600">
                Mostrando <span className="font-semibold text-gray-900">{startIndex + 1}</span> a{" "}
                <span className="font-semibold text-gray-900">{Math.min(endIndex, filteredPedidos.length)}</span> de{" "}
                <span className="font-semibold text-gray-900">{filteredPedidos.length}</span> pedidos
              </p>

              {/* Controles de paginación */}
              <div className="flex items-center gap-2">
                {/* Botón Anterior */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-primary/60 hover:bg-primary-light/30 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </button>

                {/* Números de página (solo algunos en móvil) */}
                <div className="flex items-center gap-1">
                  {getPageNumbers().slice(0, 5).map((page, index) => {
                    if (page === '...') {
                      return (
                        <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                          ...
                        </span>
                      );
                    }

                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`min-w-[36px] rounded-lg px-2.5 py-2 text-sm font-medium transition-all ${
                          currentPage === page
                            ? "bg-primary text-white"
                            : "border border-gray-200 bg-white text-gray-700 hover:border-primary/60 hover:bg-primary-light/30"
                        }`}
                        aria-label={`Ir a página ${page}`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                {/* Botón Siguiente */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-all hover:border-primary/60 hover:bg-primary-light/30 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página siguiente"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
        )}
      </div>

      {/* Modals */}
      {selectedPedido && (
        <PedidoDetailModal
          pedido={selectedPedido}
          onClose={() => setSelectedPedido(null)}
          onDelete={handleDelete}
          deleting={deleting}
          formatProductPrice={formatProductPrice}
          onUpdate={(newClientName) => {
            // Actualizar el pedido seleccionado inmediatamente para reflejar el cambio en el modal
            setSelectedPedido(prev => ({
              ...prev,
              clientName: newClientName
            }));
            // No need to reload - real-time will update the list automatically
          }}
        />
      )}
      {deliverTarget && (
        <DeliverConfirmModal
          pedido={deliverTarget}
          onConfirm={handleDeliver}
          onClose={() => setDeliverTarget(null)}
          delivering={delivering}
          formatProductPrice={formatProductPrice}
        />
      )}
      {cancelTarget && (
        <CancelConfirmDialog
          pedido={cancelTarget}
          onConfirm={handleCancel}
          onClose={() => setCancelTarget(null)}
          cancelling={cancelling}
          formatProductPrice={formatProductPrice}
        />
      )}
      {creating && (
        <CreatePedidoModal
          onClose={() => setCreating(false)}
          onCreated={() => { 
            setCreating(false); 
            // No need to refresh - real-time will update automatically
            toast.success("Pedido creado. Actualizando...", { duration: 2000 });
          }}
          userId={user?.uid}
        />
      )}
    </PageContainer>
  );
}

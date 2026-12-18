import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  where,
  limit,
  startAfter,
  runTransaction,
  serverTimestamp,
  Timestamp,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import {
  applyStockReservationRelease,
  applyDeliveryStockUpdate,
  getProductRef,
} from "./stockUtils";
import { clearDashboardCache } from "./dashboardService";
import { PEDIDO_STATUS } from "../constants/pedidoStatus";

const PEDIDOS_COLLECTION = "pedidos";
const ORDERS_COLLECTION = "orders";
const CLIENTS_COLLECTION = "clients";

// ─────────────────────────────────────────────────────────────
//  CREATE PEDIDO
//  Reserves stockReservado inside a runTransaction().
//  Physical stock is NOT decremented here.
// ─────────────────────────────────────────────────────────────
export async function createPedido({
  items,
  subtotal,
  discountType,
  discountValue,
  discount,
  total,
  currency = "PYG",
  totalInPYG = null,
  exchangeRate = null,
  paymentMethod = null, // may be null until delivery
  clientId = null,
  clientName = null,
  notes = null,
  userId,
}) {
  if (!items || items.length === 0) throw new Error("EMPTY_PEDIDO");
  if (total < 0) throw new Error("NEGATIVE_TOTAL");

  const pedidosColRef = collection(db, PEDIDOS_COLLECTION);
  const pedidoDocRef = doc(pedidosColRef);

  await runTransaction(db, async (transaction) => {
    // ── Reads first (Firestore rule: all reads before any writes) ─────────
    const productRefs = items.map((item) => getProductRef(item.productId));
    const productSnaps = await Promise.all(
      productRefs.map((ref) => transaction.get(ref)),
    );

    let clientSnap = null;
    if (clientId) {
      clientSnap = await transaction.get(doc(db, CLIENTS_COLLECTION, clientId));
    }

    // ── Validate stockDisponible (stock - stockReservado) ─────────────────
    const stockErrors = [];
    for (let i = 0; i < items.length; i++) {
      const snap = productSnaps[i];
      const item = items[i];

      if (!snap.exists()) {
        throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
      }

      const data = snap.data();
      const stock = data.stock ?? 0;
      const stockReservado = data.stockReservado ?? 0;
      const stockDisponible = stock - stockReservado;

      if (stockDisponible < item.quantity) {
        stockErrors.push({
          productId: item.productId,
          name: data.name,
          requested: item.quantity,
          disponible: stockDisponible,
        });
      }
    }

    if (stockErrors.length > 0) {
      // Encode all failing products in the error message
      const detail = stockErrors
        .map((e) => `${e.name}(disponible:${e.disponible},solicitado:${e.requested})`)
        .join("|");
      throw new Error(`INSUFFICIENT_STOCK_AVAILABLE:${detail}`);
    }

    // ── Writes: increment stockReservado for each item ────────────────────
    for (let i = 0; i < items.length; i++) {
      const data = productSnaps[i].data();
      const item = items[i];
      transaction.update(productRefs[i], {
        stockReservado: (data.stockReservado ?? 0) + item.quantity,
        updatedAt: serverTimestamp(),
        updatedBy: userId,
      });
    }

    // ── Create the pedido document ────────────────────────────────────────
    const pedidoData = {
      items: items.map(({ productId, name, sku, quantity, unitPrice, subtotal: itemSubtotal }) => ({
        productId,
        name,
        sku: sku || "",
        quantity,
        unitPrice,
        subtotal: itemSubtotal,
      })),
      subtotal,
      discountType: discountType || null,
      discountValue: discountValue || 0,
      discount: discount || 0,
      total,
      currency,
      totalInPYG: totalInPYG ?? (currency === "PYG" ? total : null),
      exchangeRate,
      paymentMethod,
      clientId: clientId || null,
      clientName: clientName?.trim() || null,
      notes: notes?.trim() || null,
      status: PEDIDO_STATUS.PENDING,
      saleOrderId: null,
      createdAt: serverTimestamp(),
      createdBy: userId,
      updatedAt: serverTimestamp(),
      deliveredAt: null,
      deliveredBy: null,
      cancelledAt: null,
      cancelledBy: null,
      cancelReason: null,
    };

    transaction.set(pedidoDocRef, pedidoData);
  });

  return { id: pedidoDocRef.id };
}

// ─────────────────────────────────────────────────────────────
//  CREATE PUBLIC WHATSAPP PEDIDO
//  Registra automáticamente un pedido originado desde el carrito
//  público al hacer clic en "Finalizar por WhatsApp".
// ─────────────────────────────────────────────────────────────
export async function createPublicWhatsAppPedido({ 
  items, 
  total, 
  currency = "PYG",
  totalInPYG = null,
  exchangeRate = null,
  notes = null 
}) {
  if (!items || items.length === 0) throw new Error("EMPTY_PEDIDO");
  if (total < 0) throw new Error("NEGATIVE_TOTAL");

  // Código amigable tipo CK-1849
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderCode = `CK-${randomSuffix}`;

  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.unitPrice || item.salePrice) || 0;
    return sum + price * (Number(item.quantity) || 1);
  }, 0);

  const pedidoData = {
    orderCode,
    items: items.map((item) => ({
      productId: item.productId || item.id || "",
      name: item.name || "",
      sku: item.sku || "",
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice || item.salePrice) || 0,
      currency: item.currency || currency,
      subtotal: Number(item.subtotal) || (Number(item.unitPrice || item.salePrice) || 0) * (Number(item.quantity) || 1),
    })),
    subtotal: subtotal || total,
    discountType: null,
    discountValue: 0,
    discount: 0,
    total: Number(total) || subtotal,
    currency: currency,
    totalInPYG: totalInPYG !== null ? Number(totalInPYG) : (currency === "PYG" ? Number(total) : null),
    exchangeRateUsed: exchangeRate !== null ? Number(exchangeRate) : null,
    paymentMethod: null,
    clientId: null,
    clientName: "Cliente WhatsApp Web",
    notes: notes?.trim() || "Pedido originado desde la tienda online vía WhatsApp",
    status: PEDIDO_STATUS.PENDING,
    origin: "whatsapp_web",
    saleOrderId: null,
    createdAt: serverTimestamp(),
    createdBy: "web_client",
    updatedAt: serverTimestamp(),
    deliveredAt: null,
    deliveredBy: null,
    cancelledAt: null,
    cancelledBy: null,
    cancelReason: null,
  };

  const docRef = await addDoc(collection(db, PEDIDOS_COLLECTION), pedidoData);
  clearDashboardCache();

  return { id: docRef.id, orderCode };
}

// ─────────────────────────────────────────────────────────────
//  UPDATE STATUS — state machine
// ─────────────────────────────────────────────────────────────

/**
 * Transitions a pedido to a new status.
 *
 * pending     → in_progress : just change status
 * pending/in_progress → cancelled: release stockReservado
 * pending/in_progress → delivered: atomic delivery (see _deliverPedido)
 *
 * A pedido that is already "delivered" or "cancelled" cannot be transitioned
 * here. Annulling a delivered sale is not currently implemented.
 */
export async function updatePedidoStatus(pedidoId, newStatus, { paymentMethod, userId } = {}) {
  if (!Object.values(PEDIDO_STATUS).includes(newStatus)) {
    throw new Error(`INVALID_STATUS:${newStatus}`);
  }

  if (newStatus === PEDIDO_STATUS.DELIVERED) {
    return _deliverPedido(pedidoId, paymentMethod, userId);
  }

  if (newStatus === PEDIDO_STATUS.CANCELLED) {
    return _cancelPedido(pedidoId, userId);
  }

  // Simple status change (pending → in_progress, etc.)
  return _changeStatus(pedidoId, newStatus, userId);
}

// ─────────────────────────────────────────────────────────────
//  INTERNAL: simple status change
// ─────────────────────────────────────────────────────────────
async function _changeStatus(pedidoId, newStatus, userId) {
  const pedidoRef = doc(db, PEDIDOS_COLLECTION, pedidoId);

  await runTransaction(db, async (transaction) => {
    const pedidoSnap = await transaction.get(pedidoRef);
    if (!pedidoSnap.exists()) throw new Error("PEDIDO_NOT_FOUND");

    const pedido = pedidoSnap.data();
    const current = pedido.status;

    if (current === PEDIDO_STATUS.DELIVERED) throw new Error("PEDIDO_ALREADY_DELIVERED");
    if (current === PEDIDO_STATUS.CANCELLED) throw new Error("PEDIDO_ALREADY_CANCELLED");

    transaction.update(pedidoRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    });
  });

  return { id: pedidoId };
}

// ─────────────────────────────────────────────────────────────
//  INTERNAL: cancel a pedido and release stock reservation
// ─────────────────────────────────────────────────────────────
async function _cancelPedido(pedidoId, userId) {
  const pedidoRef = doc(db, PEDIDOS_COLLECTION, pedidoId);

  await runTransaction(db, async (transaction) => {
    // ── Reads ─────────────────────────────────────────────────────────────
    const pedidoSnap = await transaction.get(pedidoRef);
    if (!pedidoSnap.exists()) throw new Error("PEDIDO_NOT_FOUND");

    const pedido = pedidoSnap.data();
    if (pedido.status === PEDIDO_STATUS.DELIVERED) {
      throw new Error("PEDIDO_ALREADY_DELIVERED");
    }
    if (pedido.status === PEDIDO_STATUS.CANCELLED) {
      throw new Error("PEDIDO_ALREADY_CANCELLED");
    }

    const productRefs = (pedido.items || [])
      .filter((item) => item.productId)
      .map((item) => getProductRef(item.productId));
    const productSnaps = await Promise.all(
      productRefs.map((ref) => transaction.get(ref)),
    );

    // ── Writes ────────────────────────────────────────────────────────────
    const validItems = (pedido.items || []).filter((item) => item.productId);
    applyStockReservationRelease(transaction, productRefs, productSnaps, validItems, userId);

    transaction.update(pedidoRef, {
      status: PEDIDO_STATUS.CANCELLED,
      cancelledAt: serverTimestamp(),
      cancelledBy: userId,
      updatedAt: serverTimestamp(),
    });
  });

  return { id: pedidoId };
}

// ─────────────────────────────────────────────────────────────
//  INTERNAL: deliver a pedido (atomic)
//
//  Transaction steps (all reads before any write):
//  1. GET pedido
//  2. GET products[]    → revalidate physical stock
//  3. GET client        (optional)
//  4. UPDATE products[] → stock -= qty, stockReservado -= qty
//  5. SET orders/new    → create sale record
//  6. UPDATE pedido     → status = delivered, saleOrderId
//  7. UPDATE client     → orderCount++, totalSpent += total
// ─────────────────────────────────────────────────────────────
async function _deliverPedido(pedidoId, paymentMethod, userId) {
  const pedidoRef = doc(db, PEDIDOS_COLLECTION, pedidoId);
  const newOrderRef = doc(collection(db, ORDERS_COLLECTION));

  await runTransaction(db, async (transaction) => {
    // ── Step 1: Read pedido ───────────────────────────────────────────────
    const pedidoSnap = await transaction.get(pedidoRef);
    if (!pedidoSnap.exists()) throw new Error("PEDIDO_NOT_FOUND");

    const pedido = pedidoSnap.data();
    if (pedido.status === PEDIDO_STATUS.DELIVERED) throw new Error("PEDIDO_ALREADY_DELIVERED");
    if (pedido.status === PEDIDO_STATUS.CANCELLED) throw new Error("PEDIDO_ALREADY_CANCELLED");

    // ── Step 2: Read products (revalidate physical stock) ─────────────────
    const productRefs = pedido.items.map((item) => getProductRef(item.productId));
    const productSnaps = await Promise.all(
      productRefs.map((ref) => transaction.get(ref)),
    );

    // ── Step 3: Read client (optional) ───────────────────────────────────
    let clientSnap = null;
    if (pedido.clientId) {
      clientSnap = await transaction.get(doc(db, CLIENTS_COLLECTION, pedido.clientId));
    }

    // ── Validate physical stock is still sufficient ───────────────────────
    const stockErrors = [];
    for (let i = 0; i < pedido.items.length; i++) {
      const snap = productSnaps[i];
      const item = pedido.items[i];

      if (!snap.exists()) {
        throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
      }

      const currentStock = snap.data().stock ?? 0;
      if (currentStock < item.quantity) {
        stockErrors.push({
          productId: item.productId,
          name: snap.data().name,
          requested: item.quantity,
          available: currentStock,
        });
      }
    }

    if (stockErrors.length > 0) {
      const detail = stockErrors
        .map((e) => `${e.name}(disponible:${e.available},solicitado:${e.requested})`)
        .join("|");
      throw new Error(`INSUFFICIENT_STOCK:${detail}`);
    }

    // ── Step 4: Update products (shared utility) ─────────────────────────
    applyDeliveryStockUpdate(transaction, productRefs, productSnaps, pedido.items, userId);

    // ── Step 5: Create sale record in orders collection ───────────────────
    const resolvedPaymentMethod = paymentMethod || pedido.paymentMethod;

    transaction.set(newOrderRef, {
      items: pedido.items,
      subtotal: pedido.subtotal,
      discountType: pedido.discountType,
      discountValue: pedido.discountValue,
      discount: pedido.discount,
      total: pedido.total,
      paymentMethod: resolvedPaymentMethod,
      clientId: pedido.clientId || null,
      clientName: pedido.clientName || null,
      status: "completed",
      pedidoId: pedidoId, // back-reference to track order origin
      createdBy: userId,
      createdAt: serverTimestamp(),
    });

    // ── Step 6: Mark pedido as delivered ─────────────────────────────────
    transaction.update(pedidoRef, {
      status: PEDIDO_STATUS.DELIVERED,
      saleOrderId: newOrderRef.id,
      paymentMethod: resolvedPaymentMethod,
      deliveredAt: serverTimestamp(),
      deliveredBy: userId,
      updatedAt: serverTimestamp(),
    });

    // ── Step 7: Update client stats (purchases and total spent) ───
    if (clientSnap?.exists()) {
      const clientData = clientSnap.data();
      const clientUpdates = {
        orderCount: (clientData.orderCount || 0) + 1,
        totalSpent: (clientData.totalSpent || 0) + pedido.total,
        lastPurchaseDate: serverTimestamp(),
      };
      if (!clientData.firstPurchaseDate) {
        clientUpdates.firstPurchaseDate = serverTimestamp();
      }
      transaction.update(doc(db, CLIENTS_COLLECTION, pedido.clientId), clientUpdates);
    }
  });

  clearDashboardCache();

  return { id: pedidoId, saleOrderId: newOrderRef.id };
}

// ─────────────────────────────────────────────────────────────
//  DELETE CANCELLED PEDIDO
// ─────────────────────────────────────────────────────────────
export async function deletePedido(pedidoId) {
  const pedidoRef = doc(db, PEDIDOS_COLLECTION, pedidoId);
  const snap = await getDoc(pedidoRef);
  
  if (!snap.exists()) {
    throw new Error("PEDIDO_NOT_FOUND");
  }
  
  const pedido = snap.data();
  if (pedido.status !== PEDIDO_STATUS.CANCELLED) {
    throw new Error("ONLY_CANCELLED_CAN_BE_DELETED");
  }
  
  await deleteDoc(pedidoRef);
  return { id: pedidoId };
}

// ─────────────────────────────────────────────────────────────
//  READ helpers
// ─────────────────────────────────────────────────────────────
export async function getPedidoById(id) {
  const snap = await getDoc(doc(db, PEDIDOS_COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function getPedidos({ 
  statusFilter = null, 
  dateFrom = null, 
  dateTo = null,
  pageSize = 30, 
  lastDoc = null 
} = {}) {
  const constraints = [];

  if (statusFilter && statusFilter !== "all") {
    constraints.push(where("status", "==", statusFilter));
  }

  if (dateFrom) {
    const ts = dateFrom instanceof Timestamp ? dateFrom : Timestamp.fromDate(dateFrom);
    constraints.push(where("createdAt", ">=", ts));
  }
  
  if (dateTo) {
    const ts = dateTo instanceof Timestamp ? dateTo : Timestamp.fromDate(dateTo);
    constraints.push(where("createdAt", "<=", ts));
  }

  // Ordenar siempre por fecha descendente para paginación
  // IMPORTANTE: Para filtros combinados necesitamos índice compuesto
  // Sugerencia de índice: status + createdAt (desc)
  constraints.push(orderBy("createdAt", "desc"));
  
  constraints.push(limit(pageSize + 1));
  if (lastDoc) constraints.push(startAfter(lastDoc));

  const q = query(collection(db, PEDIDOS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);

  const docs = snapshot.docs.slice(0, pageSize);
  const hasMore = snapshot.docs.length > pageSize;

  return {
    pedidos: docs.map((d) => ({ id: d.id, ...d.data() })),
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

/**
 * Get summary counts for pedidos dashboard cards.
 * NO caching - always fresh data for real-time status.
 */
export async function getPedidosSummary() {
  // Active pedidos (pending + in_progress)
  const activeQ = query(
    collection(db, PEDIDOS_COLLECTION),
    where("status", "in", [PEDIDO_STATUS.PENDING, PEDIDO_STATUS.IN_PROGRESS])
  );
  const activeSnapshot = await getDocs(activeQ);
  const active = activeSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  // All delivered pedidos (no date filter)
  const deliveredQ = query(
    collection(db, PEDIDOS_COLLECTION),
    where("status", "==", PEDIDO_STATUS.DELIVERED)
  );
  const deliveredSnapshot = await getDocs(deliveredQ);

  return {
    pending: active.filter((p) => p.status === PEDIDO_STATUS.PENDING).length,
    inProgress: active.filter((p) => p.status === PEDIDO_STATUS.IN_PROGRESS).length,
    delivered: deliveredSnapshot.docs.length,
    total: active.length,
  };
}

// ─────────────────────────────────────────────────────────────
//  REAL-TIME SUBSCRIPTIONS - onSnapshot listeners
// ─────────────────────────────────────────────────────────────

/**
 * Subscribe to pedidos in real-time with filters.
 * Returns unsubscribe function to stop listening.
 * 
 * @param {Object} options - Filter options
 * @param {string} options.statusFilter - Filter by status ("all", "pending", etc.)
 * @param {Date} options.dateFrom - Filter from date
 * @param {Date} options.dateTo - Filter to date
 * @param {number} options.pageSize - Limit results (default: 100)
 * @param {Function} options.onUpdate - Callback when data changes
 * @param {Function} options.onError - Callback on error
 * @returns {Function} unsubscribe - Call to stop listening
 */
export function subscribeToPedidos({ 
  statusFilter = null, 
  dateFrom = null, 
  dateTo = null,
  pageSize = 100,
  onUpdate,
  onError 
}) {
  const constraints = [];

  if (statusFilter && statusFilter !== "all") {
    constraints.push(where("status", "==", statusFilter));
  }

  if (dateFrom) {
    const ts = dateFrom instanceof Timestamp ? dateFrom : Timestamp.fromDate(dateFrom);
    constraints.push(where("createdAt", ">=", ts));
  }
  
  if (dateTo) {
    const ts = dateTo instanceof Timestamp ? dateTo : Timestamp.fromDate(dateTo);
    constraints.push(where("createdAt", "<=", ts));
  }

  constraints.push(orderBy("createdAt", "desc"));
  constraints.push(limit(pageSize));

  const q = query(collection(db, PEDIDOS_COLLECTION), ...constraints);

  // Real-time listener
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const pedidos = snapshot.docs.map((d) => ({ 
        id: d.id, 
        ...d.data() 
      }));
      
      if (onUpdate) {
        onUpdate(pedidos);
      }
    },
    (error) => {
      console.error("[subscribeToPedidos] Error:", error);
      if (onError) {
        onError(error);
      }
    }
  );

  return unsubscribe;
}

/**
 * Subscribe to pedidos summary (dashboard cards) in real-time.
 * 
 * @param {Function} onUpdate - Callback with summary data
 * @param {Function} onError - Callback on error
 * @returns {Function} unsubscribe - Call to stop listening
 */
export function subscribeToPedidosSummary({ onUpdate, onError }) {
  // Listen to active pedidos (pending + in_progress)
  const activeQ = query(
    collection(db, PEDIDOS_COLLECTION),
    where("status", "in", [PEDIDO_STATUS.PENDING, PEDIDO_STATUS.IN_PROGRESS])
  );

  // Listen to delivered pedidos
  const deliveredQ = query(
    collection(db, PEDIDOS_COLLECTION),
    where("status", "==", PEDIDO_STATUS.DELIVERED)
  );

  let activeCount = { pending: 0, inProgress: 0 };
  let deliveredCount = 0;

  // Subscribe to active pedidos
  const unsubscribeActive = onSnapshot(
    activeQ,
    (snapshot) => {
      const active = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      activeCount = {
        pending: active.filter((p) => p.status === PEDIDO_STATUS.PENDING).length,
        inProgress: active.filter((p) => p.status === PEDIDO_STATUS.IN_PROGRESS).length,
      };

      // Send updated summary
      if (onUpdate) {
        onUpdate({
          pending: activeCount.pending,
          inProgress: activeCount.inProgress,
          delivered: deliveredCount,
          total: activeCount.pending + activeCount.inProgress,
        });
      }
    },
    (error) => {
      console.error("[subscribeToPedidosSummary] Active error:", error);
      if (onError) onError(error);
    }
  );

  // Subscribe to delivered pedidos
  const unsubscribeDelivered = onSnapshot(
    deliveredQ,
    (snapshot) => {
      deliveredCount = snapshot.docs.length;

      // Send updated summary
      if (onUpdate) {
        onUpdate({
          pending: activeCount.pending,
          inProgress: activeCount.inProgress,
          delivered: deliveredCount,
          total: activeCount.pending + activeCount.inProgress,
        });
      }
    },
    (error) => {
      console.error("[subscribeToPedidosSummary] Delivered error:", error);
      if (onError) onError(error);
    }
  );

  // Return combined unsubscribe function
  return () => {
    unsubscribeActive();
    unsubscribeDelivered();
  };
}

// ─────────────────────────────────────────────────────────────
//  UPDATE CLIENT NAME
//  Allows admin to update the client name for WhatsApp orders
// ─────────────────────────────────────────────────────────────
export async function updatePedidoClientName(pedidoId, newClientName) {
  if (!pedidoId) throw new Error("PEDIDO_ID_REQUIRED");
  if (!newClientName || newClientName.trim() === "") {
    throw new Error("CLIENT_NAME_REQUIRED");
  }

  const pedidoRef = doc(db, PEDIDOS_COLLECTION, pedidoId);
  
  return runTransaction(db, async (transaction) => {
    const pedidoSnap = await transaction.get(pedidoRef);
    
    if (!pedidoSnap.exists()) {
      throw new Error("PEDIDO_NOT_FOUND");
    }

    transaction.update(pedidoRef, {
      clientName: newClientName.trim(),
      updatedAt: serverTimestamp(),
    });

    return { success: true };
  });
}

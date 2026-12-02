import { useState, useEffect } from "react";
import {
  sanitizeText,
  validateProductName,
  validateDescription,
  validatePurchasePrice,
  validateSalePrice,
  validateStock,
  validateSku,
  validateAttributes,
  validateSpecifications,
} from "../../utils/productValidation";
import { getCategories } from "../../services/categoryService";
import { generateSku } from "../../services/productService";
import { useCurrency } from "../../context/CurrencyContext";
import ProductGallery from "./ProductGallery";
import ProductAttributes from "./ProductAttributes";
import ProductSpecifications from "./ProductSpecifications";

function buildInitial(initialData) {
  if (!initialData) {
    return {
      name: "",
      description: "",
      categoryId: "",
      subcategoryId: "",
      sku: "",
      purchasePrice: "",
      salePrice: "",
      offerPrice: "",
      priceCurrency: "USD",
      stock: "0",
      minimumStock: "0",
      status: "active",
      isOnSale: false,
      isBestSeller: false,
      images: [],
      attributes: [],
      specifications: [],
    };
  }
  return {
    name: initialData.name || "",
    description: initialData.description || "",
    categoryId: initialData.categoryId || "",
    subcategoryId: initialData.subcategoryId || "",
    sku: initialData.sku || "",
    purchasePrice: initialData.purchasePrice?.toString() || "",
    salePrice: initialData.salePrice !== undefined && initialData.salePrice !== null ? initialData.salePrice.toString() : "",
    offerPrice: initialData.offerPrice?.toString() || "",
    priceCurrency: "USD",
    stock: initialData.stock?.toString() || "0",
    minimumStock: initialData.minimumStock?.toString() || "0",
    status: initialData.status || "active",
    isOnSale: initialData.isOnSale || false,
    isBestSeller: initialData.isBestSeller || false,
    images: initialData.images || [],
    attributes: initialData.attributes || [],
    specifications: initialData.specifications || [],
  };
}

export default function ProductForm({ initialData, categories, onSubmit, onCancel, loading }) {
  const { formatProductPrice } = useCurrency();
  const [form, setForm] = useState(() => buildInitial(initialData));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [categoryList, setCategoryList] = useState(categories || []);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [skuManuallyEdited, setSkuManuallyEdited] = useState(false);

  useEffect(() => {
    if (!categories) {
      getCategories().then(setCategoryList).catch(() => {});
    }
  }, [categories]);

  function handleChange(field, value) {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) validateField(field, value);
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, form[field]);
  }

  function validateField(field, value) {
    let err = null;
    switch (field) {
      case "name":
        err = validateProductName(sanitizeText(value));
        break;
      case "description":
        err = validateDescription(value);
        break;
      case "purchasePrice":
        err = validatePurchasePrice(value);
        break;
      case "salePrice":
        err = validateSalePrice(value);
        break;
      case "stock":
        err = validateStock(value, "El stock inicial");
        break;
      case "minimumStock":
        err = validateStock(value, "El stock mínimo");
        break;
      case "sku":
        err = validateSku(value);
        break;
    }
    setErrors((prev) => ({ ...prev, [field]: err }));
  }

  function handleImagesChange(images) {
    setForm((prev) => ({ ...prev, images }));
  }

  async function handleCategoryChange(categoryId) {
    // Al cambiar categoría principal, limpiar subcategoría
    setForm((prev) => ({ ...prev, categoryId, subcategoryId: "" }));
    setErrors((prev) => ({ ...prev, categoryId: null }));

    if (!initialData && categoryId && !skuManuallyEdited) {
      const category = categoryList.find((c) => c.id === categoryId);
      if (category) {
        try {
          const sku = await generateSku(category.name);
          setForm((prev) => ({ ...prev, sku }));
        } catch {
          // si falla la generación, el usuario puede ingresarlo manualmente
        }
      }
    }
  }

  function handleAttributesChange(attributes) {
    setForm((prev) => ({ ...prev, attributes }));
    setErrors((prev) => {
      const { attributes: attrErr, ...rest } = prev;
      return rest;
    });
  }

  function handleSpecificationsChange(specifications) {
    setForm((prev) => ({ ...prev, specifications }));
    setErrors((prev) => {
      const { specifications: specErr, ...rest } = prev;
      return rest;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const fieldsToValidate = [
      "name", "description", "purchasePrice", "salePrice",
      "stock", "minimumStock", "sku",
    ];
    const newErrors = {};
    for (const f of fieldsToValidate) {
      const err = validateFieldInternal(f, form[f]);
      if (err) newErrors[f] = err;
    }
    if (!form.categoryId) newErrors.categoryId = "La categoría es obligatoria.";

    const attrErrors = validateAttributes(form.attributes);
    if (attrErrors) newErrors.attributes = attrErrors;

    const specErrors = validateSpecifications(form.specifications);
    if (specErrors) newErrors.specifications = specErrors;

    setErrors(newErrors);
    setTouched(Object.fromEntries(fieldsToValidate.map((f) => [f, true])));

    if (Object.keys(newErrors).length > 0) return;

    if (form.images.some((img) => img instanceof File)) {
      setUploadingImages(true);
    }

    // Filter out completely blank spec rows before saving
    const cleanedSpecs = (form.specifications || []).filter(
      (s) => sanitizeText(s.name) || sanitizeText(s.value)
    );

    onSubmit({
      ...form,
      name: sanitizeText(form.name),
      description: sanitizeText(form.description),
      sku: form.sku ? sanitizeText(form.sku) : "",
      purchasePrice: Number(form.purchasePrice) || 0,
      salePrice: Number(form.salePrice) || 0,
      offerPrice: form.isOnSale && form.offerPrice ? Number(form.offerPrice) : null,
      priceCurrency: "USD",
      stock: Number(form.stock) || 0,
      minimumStock: Number(form.minimumStock) || 0,
      subcategoryId: form.subcategoryId || null,
      isOnSale: Boolean(form.isOnSale),
      isBestSeller: Boolean(form.isBestSeller),
      specifications: cleanedSpecs,
    });
  }

  function validateFieldInternal(field, value) {
    switch (field) {
      case "name": return validateProductName(sanitizeText(value));
      case "description": return validateDescription(value);
      case "purchasePrice": return validatePurchasePrice(value);
      case "salePrice": return validateSalePrice(value);
      case "offerPrice": 
        if (form.isOnSale && value) {
          const offerNum = Number(value);
          const saleNum = Number(form.salePrice);
          if (isNaN(offerNum) || offerNum <= 0) return "El precio de oferta debe ser mayor a 0.";
          if (saleNum > 0 && offerNum >= saleNum) return "El precio de oferta debe ser menor al precio de venta.";
        }
        return null;
      case "stock": return validateStock(value, "El stock inicial");
      case "minimumStock": return validateStock(value, "El stock mínimo");
      case "sku": return validateSku(value);
      default: return null;
    }
  }

  const activeCategories = categoryList.filter((c) => c.status === "active");
  // Categorías principales (sin padre)
  const parentCategories = activeCategories.filter((c) => !c.parentId);
  // Subcategorías hijas de la categoría seleccionada
  const subcategories = form.categoryId
    ? activeCategories.filter((c) => c.parentId === form.categoryId)
    : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* INFORMACIÓN GENERAL */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Información General
        </h3>
        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="prod-name" className="block text-sm font-medium text-gray-700">
              Nombre <span className="text-danger">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={() => handleBlur("name")}
              className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.name
                  ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
              placeholder="Ej: Auriculares Bluetooth Sony WH-1000XM5"
              autoFocus
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="prod-cat" className="block text-sm font-medium text-gray-700">
              Categoría <span className="text-danger">*</span>
            </label>
            <select
              id="prod-cat"
              value={form.categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, categoryId: true }))}
              className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                errors.categoryId
                  ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
            >
              <option value="">Seleccionar categoría</option>
              {parentCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="mt-1 text-xs text-red-500">{errors.categoryId}</p>}
            {!initialData && activeCategories.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                No hay categorías activas. Crea una categoría primero.
              </p>
            )}
          </div>

          {/* Subcategoría — solo aparece si la categoría tiene hijas */}
          {subcategories.length > 0 && (
            <div>
              <label htmlFor="prod-subcat" className="block text-sm font-medium text-gray-700">
                Subcategoría{" "}
                <span className="font-normal text-gray-400">(opcional)</span>
              </label>
              <select
                id="prod-subcat"
                value={form.subcategoryId}
                onChange={(e) => handleChange("subcategoryId", e.target.value)}
                className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">— Sin subcategoría —</option>
                {subcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-purchase" className="block text-sm font-medium text-gray-700">
                Precio de compra (USD){" "}
                <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                  US$
                </span>
                <input
                  id="prod-purchase"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={(e) => handleChange("purchasePrice", e.target.value)}
                  onBlur={() => handleBlur("purchasePrice")}
                  className={`block w-full rounded-lg border bg-white py-2.5 pl-11 pr-4 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                    errors.purchasePrice
                      ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                      : "border-gray-200 focus:border-primary focus:ring-primary/20"
                  }`}
                  placeholder="0.00"
                />
              </div>
              {Number(form.purchasePrice) > 0 && (
                <p className="mt-1 text-[11px] font-medium text-gray-500">
                  ≈ {formatProductPrice(form.purchasePrice, "USD", "PYG")}
                </p>
              )}
              {errors.purchasePrice && <p className="mt-1 text-xs text-red-500">{errors.purchasePrice}</p>}
            </div>

            <div>
              <label htmlFor="prod-sale" className="block text-sm font-medium text-gray-700">
                Precio de venta (USD)
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                  US$
                </span>
                <input
                  id="prod-sale"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.salePrice}
                  onChange={(e) => handleChange("salePrice", e.target.value)}
                  onBlur={() => handleBlur("salePrice")}
                  className={`block w-full rounded-lg border bg-white py-2.5 pl-11 pr-4 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                    errors.salePrice
                      ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                      : "border-gray-200 focus:border-primary focus:ring-primary/20"
                  }`}
                  placeholder="0.00"
                />
              </div>
              {Number(form.salePrice) > 0 && (
                <p className="mt-1 text-[11px] font-medium text-gray-600">
                  ≈ {formatProductPrice(form.salePrice, "USD", "PYG")} ·{" "}
                  {formatProductPrice(form.salePrice, "USD", "BRL")} ·{" "}
                  {formatProductPrice(form.salePrice, "USD", "ARS")}
                </p>
              )}
              {errors.salePrice && <p className="mt-1 text-xs text-red-500">{errors.salePrice}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-sm font-medium text-gray-700">
              Descripción
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              onBlur={() => handleBlur("description")}
              className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 resize-none ${
                errors.description
                  ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
              placeholder="Descripción opcional"
            />
            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
            {form.description && (
              <p className="mt-1 text-right text-xs text-gray-400">
                {form.description.length}/500
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-sku" className="block text-sm font-medium text-gray-700">
                SKU
              </label>
              <input
                id="prod-sku"
                type="text"
                value={form.sku}
                onChange={(e) => {
                  handleChange("sku", e.target.value);
                  setSkuManuallyEdited(true);
                }}
                onBlur={() => handleBlur("sku")}
                className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.sku
                    ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                    : "border-gray-200 focus:border-primary focus:ring-primary/20"
                }`}
                placeholder="Ej: AUD-SONY-001 o PERF-DIOR-001"
              />
              {errors.sku && <p className="mt-1 text-xs text-red-500">{errors.sku}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="prod-status" className="block text-sm font-medium text-gray-700">
              Estado
            </label>
            <select
              id="prod-status"
              value={form.status}
              onChange={(e) => handleChange("status", e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-800 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>

          {/* Producto en Oferta */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={form.isOnSale}
                  onChange={(e) => handleChange("isOnSale", e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-[#E30613] transition-colors"></div>
                <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-700">Producto en Oferta</span>
                <span className="text-xs text-gray-500">Este producto aparecerá en la sección de ofertas destacadas</span>
              </div>
            </label>
          </div>

          {/* Precio de Oferta - Solo visible si isOnSale está activado */}
          {form.isOnSale && (
            <div className="rounded-lg border-2 border-[#E30613]/20 bg-red-50/50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E30613]">
                  <span className="text-xs font-bold text-white">%</span>
                </div>
                <h4 className="text-sm font-bold text-gray-900">Configuración de Oferta</h4>
              </div>
              
              <div>
                <label htmlFor="prod-offer-price" className="block text-sm font-medium text-gray-700">
                  Precio de oferta (USD) <span className="text-danger">*</span>
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    US$
                  </span>
                  <input
                    id="prod-offer-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.offerPrice}
                    onChange={(e) => handleChange("offerPrice", e.target.value)}
                    onBlur={() => handleBlur("offerPrice")}
                    className={`block w-full rounded-lg border bg-white py-2.5 pl-11 pr-4 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                      errors.offerPrice
                        ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                        : "border-gray-200 focus:border-primary focus:ring-primary/20"
                    }`}
                    placeholder="0.00"
                  />
                </div>
                {Number(form.offerPrice) > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-gray-600">
                    ≈ {formatProductPrice(form.offerPrice, "USD", "PYG")}
                  </p>
                )}
                {errors.offerPrice && <p className="mt-1 text-xs text-red-500">{errors.offerPrice}</p>}
                
                {/* Mostrar el descuento calculado */}
                {form.offerPrice && form.salePrice && Number(form.offerPrice) < Number(form.salePrice) && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 border border-green-200">
                    <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className="text-xs font-semibold text-green-700">
                      Descuento: {Math.round(((Number(form.salePrice) - Number(form.offerPrice)) / Number(form.salePrice)) * 100)}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Switch Producto más vendido */}
          <div className="pt-2 border-t border-gray-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={form.isBestSeller}
                  onChange={(e) => handleChange("isBestSeller", e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-[#B88B35] transition-colors"></div>
                <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-700">Producto más vendido</span>
                <span className="text-xs text-gray-500">Este producto aparecerá en la sección de productos más vendidos</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* IMÁGENES */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Imágenes
        </h3>
        <div className="mt-4">
          <ProductGallery
            images={form.images}
            onChange={handleImagesChange}
            uploading={uploadingImages}
          />
        </div>
      </div>

      {/* INVENTARIO MVP */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Inventario
        </h3>
        <p className="mt-1 text-xs text-gray-400">
          Define el stock inicial y el mínimo para alertas de inventario.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prod-stock" className="block text-sm font-medium text-gray-700">
              Stock inicial <span className="text-danger">*</span>
            </label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) => handleChange("stock", e.target.value)}
              onBlur={() => handleBlur("stock")}
              className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                errors.stock
                  ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
              placeholder="0"
            />
            {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock}</p>}
          </div>
          <div>
            <label htmlFor="prod-minstock" className="block text-sm font-medium text-gray-700">
              Stock mínimo <span className="text-danger">*</span>
            </label>
            <input
              id="prod-minstock"
              type="number"
              min="0"
              step="1"
              value={form.minimumStock}
              onChange={(e) => handleChange("minimumStock", e.target.value)}
              onBlur={() => handleBlur("minimumStock")}
              className={`mt-1 block w-full rounded-lg border px-4 py-2.5 text-sm text-gray-800 transition-colors focus:outline-none focus:ring-2 ${
                errors.minimumStock
                  ? "border-red-300 focus:border-red-400 focus:ring-red/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
              placeholder="0"
            />
            {errors.minimumStock && <p className="mt-1 text-xs text-red-500">{errors.minimumStock}</p>}
          </div>
        </div>
      </div>

      {/* ESPECIFICACIONES TÉCNICAS */}
      <div>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Especificaciones Técnicas
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Ficha técnica del producto. Se muestra como tabla en la vista pública.
              Usá el ícono <span className="inline-block align-middle">⠿</span> para reordenar.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <ProductSpecifications
            specifications={form.specifications}
            onChange={handleSpecificationsChange}
            errors={errors.specifications}
            categoryId={form.categoryId}
            categoryList={categoryList}
          />
        </div>
      </div>

      {/* VARIANTES */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Variantes (Opcional)
        </h3>
        <p className="mt-1 text-xs text-gray-400">
          Si tu producto tiene diferentes colores, agrega cada uno. En futuras fases podrán tener stock independiente.
        </p>
        <div className="mt-4">
          <ProductAttributes
            attributes={form.attributes}
            onChange={handleAttributesChange}
            errors={errors.attributes}
          />
        </div>
      </div>

      {/* ACCIONES */}
      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          {loading
            ? "Guardando..."
            : initialData
            ? "Guardar cambios"
            : "Crear producto"}
        </button>
      </div>
    </form>
  );
}

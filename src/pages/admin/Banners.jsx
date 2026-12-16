import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Monitor,
  Smartphone,
  Upload,
  X,
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBannerStatus,
  reorderBanners,
  uploadOptimizedBannerFile,
} from "../../services/bannerService";
import { getCategories } from "../../services/categoryService";
import { useAuth } from "../../context/AuthContext";
import {
  BANNER_PRESETS,
  MAX_BANNER_SIZE_MB,
  optimizeBannerToWebP,
  formatFileBytes,
} from "../../utils/imageOptimizer";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/ui/SectionHeader";

function BannerImageSlot({
  variant,
  storedImage,
  pendingOptimization,
  error,
  onSelectFile,
  onClear,
}) {
  const inputRef = useRef(null);
  const preset = BANNER_PRESETS[variant];
  const isMobile = variant === "mobile";
  const Icon = isMobile ? Smartphone : Monitor;

  const previewUrl = pendingOptimization?.previewUrl || storedImage?.url || null;

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-gray-50/60 p-4">
      {/* Título y guía de dimensiones */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#8F6820] ring-1 ring-gray-200">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-gray-800">{preset.label}</p>
            <p className="text-[11px] text-gray-500">
              Recomendado: <span className="font-semibold text-gray-700">{preset.recommendedDimensions}</span>
            </p>
            <p className="text-[11px] text-gray-500">
              Máximo {MAX_BANNER_SIZE_MB} MB · JPG, PNG o WebP (se convierte automático a WebP)
            </p>
          </div>
        </div>

        {previewUrl && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 cursor-pointer"
            title={`Quitar ${preset.label}`}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Área de preview con aspect-ratio fijo */}
      <div
        onClick={() => inputRef.current?.click()}
        className={`group relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed bg-white transition-colors ${
          error
            ? "border-red-300 bg-red-50/30"
            : previewUrl
            ? "border-gray-200 hover:border-[#B88B35]"
            : "border-gray-300 hover:border-[#B88B35] hover:bg-[#FCF9F2]"
        } ${isMobile ? "mx-auto w-full max-w-[240px] aspect-square" : "w-full aspect-[16/5]"}`}
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={preset.label}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/45 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow">
                <Upload className="h-3.5 w-3.5" />
                Reemplazar imagen
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center">
            <Upload className="h-6 w-6 text-gray-400 group-hover:text-[#8F6820]" />
            <span className="text-xs font-semibold text-gray-700">
              Seleccionar imagen {isMobile ? "móvil" : "desktop"}
            </span>
            <span className="text-[11px] text-gray-400">
              {isMobile ? "Formato cuadrado / vertical" : "Formato panorámico"}
            </span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = "";
        }}
      />

      {/* Error de validación */}
      {error && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Métricas de optimización WebP */}
      {!error && pendingOptimization && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            Listo en WebP ({pendingOptimization.width}×{pendingOptimization.height} px):{" "}
            {formatFileBytes(pendingOptimization.originalBytes)} →{" "}
            <strong>{formatFileBytes(pendingOptimization.optimizedBytes)}</strong>
            {pendingOptimization.savingsPercent > 0 && ` (-${pendingOptimization.savingsPercent}%)`}
          </span>
        </div>
      )}

      {!error && !pendingOptimization && storedImage?.url && (
        <p className="mt-2 text-[11px] text-gray-500">
          Imagen actual guardada
          {storedImage.width && storedImage.height
            ? ` · ${storedImage.width}×${storedImage.height} px`
            : ""}
          {storedImage.bytes ? ` · ${formatFileBytes(storedImage.bytes)}` : ""}
          {storedImage.format ? ` · ${storedImage.format.toUpperCase()}` : ""}
        </p>
      )}
    </div>
  );
}

const EMPTY_FORM = {
  title: "",
  category: "",
  buttonText: "",
  isActive: true,
};

export default function Banners() {
  const { user } = useAuth();
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [storedDesktop, setStoredDesktop] = useState(null);
  const [storedMobile, setStoredMobile] = useState(null);
  const [pendingDesktop, setPendingDesktop] = useState(null);
  const [pendingMobile, setPendingMobile] = useState(null);
  const [slotErrors, setSlotErrors] = useState({ desktop: null, mobile: null });
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setLoading(true);
    try {
      const [bannerList, catList] = await Promise.all([
        getAllBanners(),
        getCategories().catch(() => []),
      ]);
      setBanners(bannerList);
      setCategories(
        catList
          .filter((c) => c.status === "active" && !c.parentId)
          .sort((a, b) => a.name.localeCompare(b.name))
      );
    } catch (err) {
      console.error("[Banners] Error cargando datos:", err);
      toast.error("Error al cargar los banners.");
    } finally {
      setLoading(false);
    }
  }

  function revokePendingUrls(d = pendingDesktop, m = pendingMobile) {
    if (d?.previewUrl) URL.revokeObjectURL(d.previewUrl);
    if (m?.previewUrl) URL.revokeObjectURL(m.previewUrl);
  }

  function openCreateModal() {
    revokePendingUrls();
    setEditingBanner(null);
    setForm(EMPTY_FORM);
    setStoredDesktop(null);
    setStoredMobile(null);
    setPendingDesktop(null);
    setPendingMobile(null);
    setSlotErrors({ desktop: null, mobile: null });
    setModalOpen(true);
  }

  function openEditModal(banner) {
    revokePendingUrls();
    setEditingBanner(banner);
    setForm({
      title: banner.title || "",
      category: banner.category || "",
      buttonText: banner.buttonText || "",
      isActive: banner.isActive !== false,
    });
    setStoredDesktop(banner.desktopImage || null);
    setStoredMobile(banner.mobileImage || null);
    setPendingDesktop(null);
    setPendingMobile(null);
    setSlotErrors({ desktop: null, mobile: null });
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    revokePendingUrls();
    setPendingDesktop(null);
    setPendingMobile(null);
    setModalOpen(false);
    setEditingBanner(null);
  }

  async function handleSelectVariantFile(variant, file) {
    setSlotErrors((prev) => ({ ...prev, [variant]: null }));
    try {
      const result = await optimizeBannerToWebP(file, variant);
      const previewUrl = URL.createObjectURL(result.file);
      const nextPending = { ...result, previewUrl };

      if (variant === "desktop") {
        if (pendingDesktop?.previewUrl) URL.revokeObjectURL(pendingDesktop.previewUrl);
        setPendingDesktop(nextPending);
      } else {
        if (pendingMobile?.previewUrl) URL.revokeObjectURL(pendingMobile.previewUrl);
        setPendingMobile(nextPending);
      }
    } catch (err) {
      const msg = err?.message || "No se pudo procesar la imagen.";
      setSlotErrors((prev) => ({ ...prev, [variant]: msg }));
      toast.error(msg);
    }
  }

  function handleClearVariant(variant) {
    setSlotErrors((prev) => ({ ...prev, [variant]: null }));
    if (variant === "desktop") {
      if (pendingDesktop?.previewUrl) URL.revokeObjectURL(pendingDesktop.previewUrl);
      setPendingDesktop(null);
      setStoredDesktop(null);
    } else {
      if (pendingMobile?.previewUrl) URL.revokeObjectURL(pendingMobile.previewUrl);
      setPendingMobile(null);
      setStoredMobile(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("El título del banner es obligatorio.");
      return;
    }

    const hasDesktop = Boolean(pendingDesktop || storedDesktop?.url);
    const hasMobile = Boolean(pendingMobile || storedMobile?.url);

    if (!hasDesktop && !hasMobile) {
      toast.error("Debés subir al menos una imagen (Desktop o Móvil).");
      return;
    }

    setSaving(true);
    try {
      const [uploadedDesktop, uploadedMobile] = await Promise.all([
        pendingDesktop
          ? uploadOptimizedBannerFile(pendingDesktop.file, pendingDesktop)
          : Promise.resolve(storedDesktop),
        pendingMobile
          ? uploadOptimizedBannerFile(pendingMobile.file, pendingMobile)
          : Promise.resolve(storedMobile),
      ]);

      const payload = {
        title: form.title.trim(),
        category: form.category || null,
        buttonText: form.buttonText.trim(),
        desktopImage: uploadedDesktop || null,
        mobileImage: uploadedMobile || null,
        isActive: form.isActive,
        order: editingBanner ? editingBanner.order : banners.length,
      };

      if (editingBanner) {
        await updateBanner(editingBanner.id, payload, user?.uid);
        toast.success("Banner actualizado correctamente.");
      } else {
        await createBanner(payload, user?.uid);
        toast.success("Banner creado correctamente.");
      }

      closeModal();
      await loadInitialData();
    } catch (err) {
      console.error("[Banners] Error al guardar banner:", err);
      toast.error(err?.message || "No se pudo guardar el banner.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(banner) {
    const nextState = banner.isActive === false;
    try {
      await toggleBannerStatus(banner.id, nextState, user?.uid);
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: nextState } : b))
      );
      toast.success(nextState ? "Banner activado" : "Banner desactivado");
    } catch {
      toast.error("No se pudo cambiar el estado del banner.");
    }
  }

  async function handleMove(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const reordered = [...banners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const withOrder = reordered.map((b, i) => ({ ...b, order: i }));

    setBanners(withOrder);
    try {
      await reorderBanners(withOrder);
    } catch {
      toast.error("No se pudo guardar el nuevo orden.");
      loadInitialData();
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBanner(deleteTarget);
      toast.success("Banner eliminado correctamente.");
      setDeleteTarget(null);
      await loadInitialData();
    } catch {
      toast.error("Error al eliminar el banner.");
    } finally {
      setDeleting(false);
    }
  }

  const activeCount = banners.filter((b) => b.isActive !== false).length;

  return (
    <PageContainer
      title="Banners Publicitarios"
      description="Gestiona los banners del carrusel principal con versión optimizada para escritorio y móvil"
    >
      <div className="space-y-6">
        <SectionHeader
          title=""
          description=""
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark sm:w-auto cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Nuevo banner
            </button>
          }
        />

        {/* Nota de retrocompatibilidad */}
        <div className="flex items-start gap-3 rounded-xl border border-[#B88B35]/30 bg-[#FCF9F2] p-4 text-sm text-[#6E4F15]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6820]" />
          <div>
            <p className="font-semibold">
              {activeCount > 0
                ? `Mostrando ${activeCount} banner(s) autogestionable(s) en la tienda.`
                : "Sin banners dinámicos activos: la tienda muestra los banners manuales de respaldo."}
            </p>
            <p className="mt-0.5 text-xs text-[#8A6420]">
              Las imágenes subidas aquí se redimensionan y convierten automáticamente a <strong>WebP</strong> para acelerar la carga. Si desactivás o eliminás todos, vuelven los banners estáticos automáticamente sin afectar la tienda.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : banners.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center px-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FCF9F2] text-[#8F6820]">
              <ImageIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-bold text-gray-800">
              Todavía no creaste banners dinámicos
            </h3>
            <p className="mt-1 max-w-md text-sm text-gray-500">
              Actualmente la portada muestra los banners manuales del sistema. Creá un nuevo banner cuando quieras reemplazarlos de forma autogestionable.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-dark cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Crear primer banner
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {banners.map((banner, index) => {
              const isActive = banner.isActive !== false;
              return (
                <div
                  key={banner.id}
                  className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition-all lg:flex-row lg:items-center lg:justify-between ${
                    isActive ? "border-border" : "border-gray-200 opacity-70"
                  }`}
                >
                  {/* Orden + previews */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0 flex-1">
                    {/* Controles de orden */}
                    <div className="flex sm:flex-col items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMove(index, -1)}
                        disabled={index === 0}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Subir orden"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <span className="text-xs font-bold text-gray-500">#{index + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleMove(index, 1)}
                        disabled={index === banners.length - 1}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Bajar orden"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Miniaturas Desktop + Móvil */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="space-y-1">
                        <div className="h-16 w-40 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                          {banner.desktopImage?.url ? (
                            <img
                              src={banner.desktopImage.url}
                              alt={`${banner.title} Desktop`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                              Sin Desktop
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-center font-medium text-gray-500">Desktop</p>
                      </div>

                      <div className="space-y-1">
                        <div className="h-16 w-16 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                          {banner.mobileImage?.url ? (
                            <img
                              src={banner.mobileImage.url}
                              alt={`${banner.title} Móvil`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400 text-center px-1">
                              Fallback
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-center font-medium text-gray-500">Móvil</p>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-bold text-gray-900">
                          {banner.title}
                        </h3>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isActive ? "Activo" : "Inactivo"}
                        </span>
                        {index === 0 && isActive && (
                          <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                            Principal (LCP prioritario)
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                          Destino:{" "}
                          <strong className="text-gray-700">
                            {banner.category || "Catálogo general"}
                          </strong>
                        </span>
                        {banner.buttonText && (
                          <span>
                            Botón: <strong className="text-gray-700">{banner.buttonText}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 lg:border-t-0 lg:pt-0">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(banner)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 cursor-pointer"
                    >
                      {isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                          Desactivar
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-600" />
                          Activar
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(banner)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:border-[#B88B35] hover:bg-[#FCF9F2] cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(banner)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Banner */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 pt-6 pb-10 backdrop-blur-xs sm:items-center sm:pt-0"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">
                {editingBanner ? "Editar banner publicitario" : "Nuevo banner publicitario"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(100vh-8rem)] overflow-y-auto p-6 space-y-6"
            >
              {/* Datos generales */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="banner-title" className="block text-sm font-medium text-gray-700">
                    Título / Descripción (alt) <span className="text-danger">*</span>
                  </label>
                  <input
                    id="banner-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Ej: Promoción Perfumes Árabes"
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/20"
                  />
                </div>

                <div>
                  <label htmlFor="banner-cat" className="block text-sm font-medium text-gray-700">
                    Categoría al hacer clic <span className="font-normal text-gray-400">(opcional)</span>
                  </label>
                  <select
                    id="banner-cat"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/20"
                  >
                    <option value="">Todo el catálogo (sin filtro)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="banner-btn" className="block text-sm font-medium text-gray-700">
                    Texto del botón CTA <span className="font-normal text-gray-400">(opcional)</span>
                  </label>
                  <input
                    id="banner-btn"
                    type="text"
                    value={form.buttonText}
                    onChange={(e) => setForm((p) => ({ ...p, buttonText: e.target.value }))}
                    placeholder="Ej: Comprar ahora (dejar vacío si no lleva botón)"
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/20"
                  />
                </div>
              </div>

              {/* Doble subida: Desktop + Móvil */}
              <div className="space-y-4">
                <BannerImageSlot
                  variant="desktop"
                  storedImage={storedDesktop}
                  pendingOptimization={pendingDesktop}
                  error={slotErrors.desktop}
                  onSelectFile={(file) => handleSelectVariantFile("desktop", file)}
                  onClear={() => handleClearVariant("desktop")}
                />

                <BannerImageSlot
                  variant="mobile"
                  storedImage={storedMobile}
                  pendingOptimization={pendingMobile}
                  error={slotErrors.mobile}
                  onSelectFile={(file) => handleSelectVariantFile("mobile", file)}
                  onClear={() => handleClearVariant("mobile")}
                />
              </div>

              {/* Estado activo */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="peer sr-only"
                  />
                  <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-[#8C6010] transition-colors" />
                  <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  Banner activo y visible en la tienda
                </span>
              </label>

              {/* Footer modal */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#8C6010] via-[#B88B35] to-[#8C6010] px-5 py-2 text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Subiendo y guardando...
                    </>
                  ) : editingBanner ? (
                    "Guardar cambios"
                  ) : (
                    "Crear banner"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-gray-900">Eliminar banner</h3>
            <p className="mt-2 text-sm text-gray-600">
              ¿Seguro que querés eliminar <strong>{deleteTarget.title}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}

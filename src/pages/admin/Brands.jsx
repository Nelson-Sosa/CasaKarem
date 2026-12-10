import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Eye, EyeOff, GripVertical, Award, ExternalLink, Upload, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  toggleBrandStatus,
  reorderBrands,
} from "../../services/brandService";
import toast from "react-hot-toast";
import PageContainer from "../../components/layout/PageContainer";
import SectionHeader from "../../components/ui/SectionHeader";

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    website: "",
    isActive: true,
    order: 0,
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const data = await getAllBrands();
      setBrands(data);
    } catch (error) {
      console.error("Error loading brands:", error);
      // No mostrar toast si es problema de permisos inicial
      if (error.code !== "permission-denied") {
        toast.error("Error al cargar las marcas");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (brand = null) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        slug: brand.slug,
        description: brand.description || "",
        website: brand.website || "",
        isActive: brand.isActive,
        order: brand.order,
      });
      setLogoPreview(brand.logoUrl);
    } else {
      setEditingBrand(null);
      setFormData({
        name: "",
        slug: "",
        description: "",
        website: "",
        isActive: true,
        order: brands.length,
      });
      setLogoPreview(null);
    }
    setLogoFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBrand(null);
    setLogoFile(null);
    setLogoPreview(null);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("El logo no puede superar los 5MB");
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }

    if (!editingBrand && !logoFile) {
      toast.error("El logo es obligatorio para nuevas marcas");
      return;
    }

    try {
      setSubmitting(true);
      
      if (editingBrand) {
        await updateBrand(editingBrand.id, formData, logoFile);
        toast.success("Marca actualizada correctamente");
      } else {
        await createBrand(formData, logoFile);
        toast.success("Marca creada correctamente");
      }
      
      await loadBrands();
      handleCloseModal();
    } catch (error) {
      console.error("Error saving brand:", error);
      toast.error("Error al guardar la marca");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (brand) => {
    if (!window.confirm(`¿Estás seguro de eliminar la marca "${brand.name}"?`)) {
      return;
    }

    try {
      await deleteBrand(brand.id);
      toast.success("Marca eliminada correctamente");
      await loadBrands();
    } catch (error) {
      console.error("Error deleting brand:", error);
      toast.error("Error al eliminar la marca");
    }
  };

  const handleToggleStatus = async (brand) => {
    try {
      await toggleBrandStatus(brand.id, !brand.isActive);
      toast.success(`Marca ${!brand.isActive ? "activada" : "desactivada"}`);
      await loadBrands();
    } catch (error) {
      console.error("Error toggling brand status:", error);
      toast.error("Error al cambiar el estado");
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    
    // Auto-generate slug from name
    if (name === "name") {
      setFormData((prev) => ({
        ...prev,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      }));
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeader
        title="Gestión de Marcas"
        description="Administra los logos y marcas oficiales"
        action={
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nueva Marca
          </button>
        }
      />

      {/* Brands Grid */}
      <div className="mt-6">
        {brands.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <Award className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No hay marcas</h3>
            <p className="mt-1 text-sm text-gray-500">Comienza agregando la primera marca</p>
            <button
              onClick={() => handleOpenModal()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Nueva Marca
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className={`group relative ${!brand.isActive ? "opacity-50" : ""}`}
              >
                {/* Tarjeta uniforme con altura fija */}
                <div className="relative h-24 sm:h-28 flex items-center justify-center rounded-lg border border-gray-200/80 bg-white p-4 transition-all duration-200 hover:border-[#B88B35] hover:shadow-md">
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="max-h-10 sm:max-h-12 max-w-[80%] object-contain mix-blend-multiply"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Award className="h-8 w-8 text-gray-300" />
                    </div>
                  )}
                  
                  {/* Status Badge - Esquina superior derecha */}
                  <div className="absolute right-2 top-2">
                    {brand.isActive ? (
                      <div className="rounded-full bg-green-500 p-1">
                        <Eye className="h-3 w-3 text-white" />
                      </div>
                    ) : (
                      <div className="rounded-full bg-gray-400 p-1">
                        <EyeOff className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Info y acciones debajo */}
                <div className="mt-2">
                  <p className="truncate text-xs sm:text-sm font-semibold text-gray-900">{brand.name}</p>
                  {brand.website && (
                    <a
                      href={brand.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-gray-500 hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span className="truncate">Sitio web</span>
                    </a>
                  )}
                </div>

                {/* Botones de acción */}
                <div className="mt-2 flex gap-1">
                  <button
                    onClick={() => handleToggleStatus(brand)}
                    className="flex-1 rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200 transition-colors"
                    title={brand.isActive ? "Desactivar" : "Activar"}
                  >
                    {brand.isActive ? <EyeOff className="h-4 w-4 mx-auto" /> : <Eye className="h-4 w-4 mx-auto" />}
                  </button>
                  <button
                    onClick={() => handleOpenModal(brand)}
                    className="flex-1 rounded bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100 transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4 mx-auto" />
                  </button>
                  <button
                    onClick={() => handleDelete(brand)}
                    className="flex-1 rounded bg-red-50 p-1.5 text-red-600 hover:bg-red-100 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4 mx-auto" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-lg my-8 rounded-xl bg-white p-4 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="mb-4 flex items-center justify-between sticky top-0 bg-white z-10 pb-2 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">
                  {editingBrand ? "Editar Marca" : "Nueva Marca"}
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="rounded-lg p-1 hover:bg-gray-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo {!editingBrand && <span className="text-red-500">*</span>}
                  </label>
                  
                  {logoPreview ? (
                    <div className="relative mx-auto w-32 h-32 sm:w-48 sm:h-48 rounded-lg border-2 border-gray-200 bg-gray-50 p-3 sm:p-4">
                      <img
                        src={logoPreview}
                        alt="Preview"
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-32 sm:h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                      <Upload className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400 mb-2" />
                      <p className="text-xs sm:text-sm text-gray-500">Click para subir logo</p>
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">PNG, JPG, SVG (máx. 5MB)</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Slug (URL amigable)
                  </label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Website */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sitio Web
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://www.ejemplo.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Order & Active */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Orden
                    </label>
                    <input
                      type="number"
                      name="order"
                      value={formData.order}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleInputChange}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-gray-700">Activa</span>
                    </label>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary/90 disabled:opacity-50"
                  >
                    {submitting ? "Guardando..." : editingBrand ? "Actualizar" : "Crear"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageContainer>
  );
}

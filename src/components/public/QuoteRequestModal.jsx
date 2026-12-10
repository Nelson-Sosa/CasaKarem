import { useState, useEffect } from "react";
import { X, User, Phone, Package, MessageCircle, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function QuoteRequestModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    productos: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setFormData({ nombre: "", telefono: "", productos: "" });
        setErrors({});
      }, 300);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar nombre
    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    } else if (formData.nombre.trim().length < 3) {
      newErrors.nombre = "El nombre debe tener al menos 3 caracteres";
    } else if (!/^[a-záéíóúñü\s]+$/i.test(formData.nombre.trim())) {
      newErrors.nombre = "El nombre solo puede contener letras y espacios";
    }

    // Validar teléfono (opcional, pero si se completa debe ser válido)
    if (formData.telefono.trim() && !/^[0-9+\s()-]+$/.test(formData.telefono.trim())) {
      newErrors.telefono = "Ingresá un número de teléfono válido";
    }

    // Validar productos
    if (!formData.productos.trim()) {
      newErrors.productos = "Describí los productos que te interesan";
    } else if (formData.productos.trim().length < 10) {
      newErrors.productos = "Describí los productos con más detalle (mínimo 10 caracteres)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Generar mensaje de WhatsApp
    const whatsappMessage = encodeURIComponent(
      `¡Hola! Quiero solicitar un presupuesto mayorista.\n\n` +
      `👤 Nombre: ${formData.nombre.trim()}\n` +
      `${formData.telefono.trim() ? `📱 Teléfono: ${formData.telefono.trim()}\n` : ''}` +
      `📦 Productos de interés:\n${formData.productos.trim()}\n\n` +
      `Enviado desde casakaremsrl.web.app`
    );

    // Abrir WhatsApp
    window.open(`https://wa.me/595987158146?text=${whatsappMessage}`, '_blank');

    // Cerrar modal después de un breve delay
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col"
          >
            {/* Header con degradado */}
            <div className="relative bg-gradient-to-r from-[#E30613] to-[#c70510] px-4 py-4 sm:px-6 sm:py-5 flex-shrink-0">
              {/* Botón cerrar */}
              <button
                onClick={onClose}
                className="absolute right-3 top-3 sm:right-4 sm:top-4 rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Cerrar modal"
              >
                <X size={18} className="sm:w-5 sm:h-5" />
              </button>

              {/* Título */}
              <div className="flex items-center gap-2.5 sm:gap-3 pr-10">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm flex-shrink-0">
                  <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-base sm:text-xl font-bold text-white leading-tight">
                    Solicitar Presupuesto Mayorista
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                    Completá tus datos para recibir una cotización
                  </p>
                </div>
              </div>
            </div>

            {/* Form Content con scroll */}
            <div className="overflow-y-auto flex-1">
              <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5">
              {/* Nombre */}
              <div>
                <label htmlFor="nombre" className="mb-1.5 sm:mb-2 flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                  <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#E30613] flex-shrink-0" />
                  Nombre completo *
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Juan Pérez"
                  className={`w-full rounded-lg border-2 px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 outline-none transition-all ${
                    errors.nombre
                      ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                      : "border-gray-200 bg-white focus:border-[#E30613] focus:ring-2 focus:ring-[#E30613]/20"
                  }`}
                />
                {errors.nombre && (
                  <p className="mt-1 sm:mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <span className="inline-block h-1 w-1 rounded-full bg-red-600 flex-shrink-0" />
                    {errors.nombre}
                  </p>
                )}
              </div>

              {/* Teléfono */}
              <div>
                <label htmlFor="telefono" className="mb-1.5 sm:mb-2 flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                  <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#E30613] flex-shrink-0" />
                  Teléfono <span className="text-xs font-normal text-gray-500">(opcional)</span>
                </label>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="Ej: 0981 123 456"
                  className={`w-full rounded-lg border-2 px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 outline-none transition-all ${
                    errors.telefono
                      ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                      : "border-gray-200 bg-white focus:border-[#E30613] focus:ring-2 focus:ring-[#E30613]/20"
                  }`}
                />
                {errors.telefono && (
                  <p className="mt-1 sm:mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <span className="inline-block h-1 w-1 rounded-full bg-red-600 flex-shrink-0" />
                    {errors.telefono}
                  </p>
                )}
              </div>

              {/* Productos */}
              <div>
                <label htmlFor="productos" className="mb-1.5 sm:mb-2 flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                  <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#E30613] flex-shrink-0" />
                  ¿Qué productos te interesan? *
                </label>
                <textarea
                  id="productos"
                  name="productos"
                  value={formData.productos}
                  onChange={handleChange}
                  placeholder="Ej: Perfumes importados Jean Paul Gaultier, Samsung Galaxy A54, Auriculares inalámbricos..."
                  rows={3}
                  maxLength={500}
                  className={`w-full rounded-lg border-2 px-3 py-2 sm:px-4 sm:py-2.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 outline-none transition-all resize-none ${
                    errors.productos
                      ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                      : "border-gray-200 bg-white focus:border-[#E30613] focus:ring-2 focus:ring-[#E30613]/20"
                  }`}
                />
                <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-2">
                  {errors.productos ? (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <span className="inline-block h-1 w-1 rounded-full bg-red-600 flex-shrink-0" />
                      <span className="line-clamp-1">{errors.productos}</span>
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">
                      Mínimo 10 caracteres
                    </p>
                  )}
                  <p className="text-xs text-gray-400 flex-shrink-0">
                    {formData.productos.length}/500
                  </p>
                </div>
              </div>

              {/* Info adicional */}
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-2.5 sm:p-3">
                <p className="text-xs text-blue-800 leading-relaxed">
                  <strong className="font-semibold">Nota:</strong> Al enviar este formulario, se abrirá WhatsApp con tu mensaje pre-cargado para que puedas enviarlo directamente a nuestro equipo de ventas.
                </p>
              </div>

              {/* Botón submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E30613] to-[#c70510] px-4 py-3 sm:px-6 sm:py-3.5 text-sm sm:text-base font-bold text-white shadow-lg transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                <span className="truncate">{isSubmitting ? "Redirigiendo..." : "Solicitar Cotización por WhatsApp"}</span>
              </button>

              {/* Texto de campos requeridos */}
              <p className="text-center text-xs text-gray-500 pb-1">
                Los campos marcados con <span className="text-red-600 font-bold">*</span> son obligatorios
              </p>
            </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * imageOptimizer.js — Validación, redimensionado y conversión automática a WebP en cliente.
 *
 * Procesa imágenes en HTML5 Canvas antes de subirlas al storage (Cloudinary),
 * reduciendo el peso para mejorar el LCP sin perder nitidez ni deformar proporciones.
 */

export const MAX_BANNER_SIZE_MB = 2;
export const MAX_BANNER_SIZE_BYTES = MAX_BANNER_SIZE_MB * 1024 * 1024;

export const ALLOWED_BANNER_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const BANNER_PRESETS = {
  desktop: {
    key: "desktop",
    label: "Banner Desktop",
    recommendedDimensions: "1920 × 600 px (proporción panorámica ~16:5 o 16:9)",
    maxWidth: 1920,
    quality: 0.83,
  },
  mobile: {
    key: "mobile",
    label: "Banner Móvil",
    recommendedDimensions: "800 × 800 px o 800 × 1000 px (cuadrada / vertical)",
    maxWidth: 800,
    quality: 0.83,
  },
};

/**
 * Valida formato y peso máximo de un archivo de imagen de banner.
 * @param {File} file
 * @throws {Error} Mensaje descriptivo en español si falla la validación
 */
export function validateBannerFile(file) {
  if (!(file instanceof File)) {
    throw new Error("El archivo seleccionado no es válido.");
  }

  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_BANNER_MIME_TYPES.includes(mime)) {
    throw new Error(
      `Formato no válido (${file.type || "desconocido"}). Solo se aceptan imágenes JPG, PNG o WebP.`
    );
  }

  if (file.size > MAX_BANNER_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(
      `La imagen pesa ${sizeMB} MB y supera el límite máximo permitido de ${MAX_BANNER_SIZE_MB} MB.`
    );
  }
}

/**
 * Carga un File como HTMLImageElement y devuelve sus dimensiones reales.
 * @param {File} file
 * @returns {Promise<{ img: HTMLImageElement, objectUrl: string }>}
 */
function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No se pudo leer la imagen. Verifica que el archivo no esté dañado."));
    };
    img.src = objectUrl;
  });
}

/**
 * Formatea bytes en texto legible (KB / MB).
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Valida, redimensiona proporcionalmente y convierte una imagen a formato WebP.
 *
 * @param {File} file - Imagen original (JPG, PNG o WebP <= 2 MB)
 * @param {"desktop"|"mobile"} variant - Variante del banner
 * @returns {Promise<{
 *   file: File,
 *   originalBytes: number,
 *   optimizedBytes: number,
 *   width: number,
 *   height: number,
 *   savingsPercent: number
 * }>}
 */
export async function optimizeBannerToWebP(file, variant = "desktop") {
  validateBannerFile(file);

  const preset = BANNER_PRESETS[variant] || BANNER_PRESETS.desktop;
  const { maxWidth, quality } = preset;

  const { img, objectUrl } = await loadImageFromFile(file);

  try {
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;

    if (!origW || !origH) {
      throw new Error("La imagen no tiene dimensiones válidas.");
    }

    // Redimensionar proporcionalmente solo si supera el ancho máximo (nunca estira)
    let targetW = origW;
    let targetH = origH;
    if (origW > maxWidth) {
      targetW = maxWidth;
      targetH = Math.round((origH * maxWidth) / origW);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("El navegador no soporta procesamiento de imágenes en Canvas.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webpBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("No se pudo convertir la imagen a WebP."));
        },
        "image/webp",
        quality
      );
    });

    const baseName = (file.name || "banner").replace(/\.[^/.]+$/, "");
    const webpFile = new File([webpBlob], `${baseName}-${variant}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });

    const originalBytes = file.size;
    const optimizedBytes = webpFile.size;
    const savingsPercent =
      originalBytes > 0
        ? Math.max(0, Math.round(((originalBytes - optimizedBytes) / originalBytes) * 100))
        : 0;

    return {
      file: webpFile,
      originalBytes,
      optimizedBytes,
      width: targetW,
      height: targetH,
      savingsPercent,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

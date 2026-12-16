import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { uploadImage as cloudinaryUpload, deleteImage as cloudinaryDelete } from "./cloudinary";
import { optimizeBannerToWebP } from "../utils/imageOptimizer";
import { getCache, setCache, clearCache } from "../utils/memoryCache";

const BANNERS_COLLECTION = "banners";
const CACHE_ACTIVE_BANNERS = "active_banners";

/**
 * Obtiene todos los banners para el panel administrativo ordenados por `order`.
 */
export async function getAllBanners() {
  try {
    const q = query(collection(db, BANNERS_COLLECTION), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (error) {
    if (error.code === "permission-denied" || error.code === "unavailable") {
      console.warn("[bannerService] Colección banners no accesible:", error.message);
      return [];
    }
    throw error;
  }
}

/**
 * Obtiene los banners activos para el storefront (con caché en RAM y fallback seguro a []).
 */
export async function getActiveBanners() {
  const cached = getCache(CACHE_ACTIVE_BANNERS);
  if (cached) return cached;

  try {
    const banners = await getAllBanners();
    const active = banners.filter(
      (b) =>
        b.isActive !== false &&
        Boolean(b.desktopImage?.url || b.mobileImage?.url)
    );
    setCache(CACHE_ACTIVE_BANNERS, active);
    return active;
  } catch (error) {
    console.warn("[bannerService] Fallback a banners estáticos:", error?.message || error);
    return [];
  }
}

/**
 * Optimiza a WebP y sube una variante de banner ("desktop" o "mobile") a Cloudinary.
 */
export async function uploadBannerImage(file, variant = "desktop") {
  const optimized = await optimizeBannerToWebP(file, variant);
  return uploadOptimizedBannerFile(optimized.file, optimized);
}

/**
 * Sube un File WebP ya optimizado en cliente a Cloudinary y retorna su metadata.
 */
export async function uploadOptimizedBannerFile(webpFile, meta = {}) {
  const uploaded = await cloudinaryUpload(webpFile);
  return {
    url: uploaded.url,
    publicId: uploaded.publicId,
    width: uploaded.width || meta.width || null,
    height: uploaded.height || meta.height || null,
    bytes: uploaded.bytes || meta.optimizedBytes || webpFile.size,
    format: "webp",
  };
}

/**
 * Crea un nuevo banner publicitario en Firestore.
 */
export async function createBanner(bannerData, userId = null) {
  const payload = {
    title: (bannerData.title || "").trim(),
    category: bannerData.category?.trim() || null,
    buttonText: (bannerData.buttonText || "").trim(),
    desktopImage: bannerData.desktopImage || null,
    mobileImage: bannerData.mobileImage || null,
    isActive: bannerData.isActive !== false,
    order: Number(bannerData.order) || 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: userId || null,
    updatedBy: userId || null,
  };

  const docRef = await addDoc(collection(db, BANNERS_COLLECTION), payload);
  clearCache(CACHE_ACTIVE_BANNERS);
  return { id: docRef.id, ...payload };
}

/**
 * Actualiza un banner existente en Firestore.
 */
export async function updateBanner(bannerId, bannerData, userId = null) {
  const payload = {
    title: (bannerData.title || "").trim(),
    category: bannerData.category?.trim() || null,
    buttonText: (bannerData.buttonText || "").trim(),
    desktopImage: bannerData.desktopImage || null,
    mobileImage: bannerData.mobileImage || null,
    isActive: bannerData.isActive !== false,
    order: Number(bannerData.order) || 0,
    updatedAt: serverTimestamp(),
    updatedBy: userId || null,
  };

  await updateDoc(doc(db, BANNERS_COLLECTION, bannerId), payload);
  clearCache(CACHE_ACTIVE_BANNERS);
  return { id: bannerId, ...payload };
}

/**
 * Alterna el estado activo/inactivo de un banner.
 */
export async function toggleBannerStatus(bannerId, isActive, userId = null) {
  await updateDoc(doc(db, BANNERS_COLLECTION, bannerId), {
    isActive: Boolean(isActive),
    updatedAt: serverTimestamp(),
    updatedBy: userId || null,
  });
  clearCache(CACHE_ACTIVE_BANNERS);
}

/**
 * Persiste el nuevo orden de los banners en batch.
 */
export async function reorderBanners(orderedBanners) {
  const batch = writeBatch(db);
  orderedBanners.forEach((banner, index) => {
    batch.update(doc(db, BANNERS_COLLECTION, banner.id), {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  clearCache(CACHE_ACTIVE_BANNERS);
}

/**
 * Elimina un banner de Firestore y limpia sus imágenes de Cloudinary si existen.
 */
export async function deleteBanner(banner) {
  if (!banner?.id) return;

  const publicIds = [
    banner.desktopImage?.publicId,
    banner.mobileImage?.publicId,
  ].filter(Boolean);

  await Promise.allSettled(publicIds.map((pid) => cloudinaryDelete(pid)));
  await deleteDoc(doc(db, BANNERS_COLLECTION, banner.id));
  clearCache(CACHE_ACTIVE_BANNERS);
}

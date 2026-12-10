import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { uploadImage as cloudinaryUpload } from "./cloudinary";
import { deleteImage as cloudinaryDelete } from "./cloudinary";

const BRANDS_COLLECTION = "brands";

/**
 * Obtener todas las marcas ordenadas por orden/nombre
 */
export async function getAllBrands() {
  try {
    const q = query(collection(db, BRANDS_COLLECTION), orderBy("order", "asc"), orderBy("name", "asc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    // Si la colección no existe o no hay permisos, retornar array vacío
    if (error.code === "permission-denied" || error.code === "unavailable") {
      console.warn("Brands collection not accessible. Returning empty array.");
      return [];
    }
    console.error("Error getting brands:", error);
    throw error;
  }
}

/**
 * Obtener solo marcas activas
 */
export async function getActiveBrands() {
  try {
    const brands = await getAllBrands();
    return brands.filter((brand) => brand.isActive !== false);
  } catch (error) {
    // Si hay error, retornar array vacío en lugar de propagar
    console.warn("Error getting active brands. Returning empty array:", error.message);
    return [];
  }
}

/**
 * Obtener una marca por ID
 */
export async function getBrandById(brandId) {
  try {
    const docRef = doc(db, BRANDS_COLLECTION, brandId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("Brand not found");
    }
  } catch (error) {
    console.error("Error getting brand:", error);
    throw error;
  }
}

/**
 * Subir logo de marca a Cloudinary
 */
export async function uploadBrandLogo(file) {
  try {
    const result = await cloudinaryUpload(file);
    return {
      url: result.url,
      publicId: result.publicId,
    };
  } catch (error) {
    console.error("Error uploading brand logo:", error);
    throw error;
  }
}

/**
 * Eliminar logo de Cloudinary
 */
export async function deleteBrandLogo(publicId) {
  try {
    if (!publicId) return;
    await cloudinaryDelete(publicId);
  } catch (error) {
    // Si el archivo no existe, no es un error crítico
    console.warn("Error deleting brand logo (non-critical):", error);
  }
}

/**
 * Crear una nueva marca
 */
export async function createBrand(brandData, logoFile) {
  try {
    let logoUrl = null;
    let logoPublicId = null;
    
    // Subir logo si existe
    if (logoFile) {
      const uploadResult = await uploadBrandLogo(logoFile);
      logoUrl = uploadResult.url;
      logoPublicId = uploadResult.publicId;
    }
    
    const newBrand = {
      name: brandData.name,
      slug: brandData.slug || brandData.name.toLowerCase().replace(/\s+/g, "-"),
      description: brandData.description || "",
      logoUrl,
      logoPublicId,
      website: brandData.website || "",
      isActive: brandData.isActive !== false,
      order: brandData.order || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    const docRef = await addDoc(collection(db, BRANDS_COLLECTION), newBrand);
    return { id: docRef.id, ...newBrand };
  } catch (error) {
    console.error("Error creating brand:", error);
    throw error;
  }
}

/**
 * Actualizar una marca
 */
export async function updateBrand(brandId, brandData, logoFile) {
  try {
    const docRef = doc(db, BRANDS_COLLECTION, brandId);
    const currentBrand = await getBrandById(brandId);
    
    let logoUrl = currentBrand.logoUrl;
    let logoPublicId = currentBrand.logoPublicId;
    
    // Si hay nuevo logo, eliminar el anterior y subir el nuevo
    if (logoFile) {
      if (currentBrand.logoPublicId) {
        await deleteBrandLogo(currentBrand.logoPublicId);
      }
      const uploadResult = await uploadBrandLogo(logoFile);
      logoUrl = uploadResult.url;
      logoPublicId = uploadResult.publicId;
    }
    
    const updatedBrand = {
      name: brandData.name,
      slug: brandData.slug || brandData.name.toLowerCase().replace(/\s+/g, "-"),
      description: brandData.description || "",
      logoUrl,
      logoPublicId,
      website: brandData.website || "",
      isActive: brandData.isActive !== false,
      order: brandData.order || 0,
      updatedAt: serverTimestamp(),
    };
    
    await updateDoc(docRef, updatedBrand);
    return { id: brandId, ...updatedBrand };
  } catch (error) {
    console.error("Error updating brand:", error);
    throw error;
  }
}

/**
 * Eliminar una marca
 */
export async function deleteBrand(brandId) {
  try {
    const brand = await getBrandById(brandId);
    
    // Eliminar logo de Cloudinary
    if (brand.logoPublicId) {
      await deleteBrandLogo(brand.logoPublicId);
    }
    
    // Eliminar documento de Firestore
    await deleteDoc(doc(db, BRANDS_COLLECTION, brandId));
  } catch (error) {
    console.error("Error deleting brand:", error);
    throw error;
  }
}

/**
 * Reordenar marcas
 */
export async function reorderBrands(brandsWithNewOrder) {
  try {
    const updatePromises = brandsWithNewOrder.map((brand) => {
      const docRef = doc(db, BRANDS_COLLECTION, brand.id);
      return updateDoc(docRef, { order: brand.order, updatedAt: serverTimestamp() });
    });
    
    await Promise.all(updatePromises);
  } catch (error) {
    console.error("Error reordering brands:", error);
    throw error;
  }
}

/**
 * Activar/Desactivar marca
 */
export async function toggleBrandStatus(brandId, isActive) {
  try {
    const docRef = doc(db, BRANDS_COLLECTION, brandId);
    await updateDoc(docRef, {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error toggling brand status:", error);
    throw error;
  }
}

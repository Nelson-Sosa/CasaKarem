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
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "../firebase/firebaseConfig";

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
 * Subir logo de marca al Storage
 */
export async function uploadBrandLogo(file, brandName) {
  try {
    const timestamp = Date.now();
    const sanitizedName = brandName.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
    const filename = `${sanitizedName}_${timestamp}.${file.name.split(".").pop()}`;
    const storageRef = ref(storage, `brands/${filename}`);
    
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    
    return { url: downloadURL, path: `brands/${filename}` };
  } catch (error) {
    console.error("Error uploading brand logo:", error);
    throw error;
  }
}

/**
 * Eliminar logo del Storage
 */
export async function deleteBrandLogo(logoPath) {
  try {
    if (!logoPath) return;
    const storageRef = ref(storage, logoPath);
    await deleteObject(storageRef);
  } catch (error) {
    // Si el archivo no existe, no es un error crítico
    if (error.code !== "storage/object-not-found") {
      console.error("Error deleting brand logo:", error);
      throw error;
    }
  }
}

/**
 * Crear una nueva marca
 */
export async function createBrand(brandData, logoFile) {
  try {
    let logoUrl = null;
    let logoPath = null;
    
    // Subir logo si existe
    if (logoFile) {
      const uploadResult = await uploadBrandLogo(logoFile, brandData.name);
      logoUrl = uploadResult.url;
      logoPath = uploadResult.path;
    }
    
    const newBrand = {
      name: brandData.name,
      slug: brandData.slug || brandData.name.toLowerCase().replace(/\s+/g, "-"),
      description: brandData.description || "",
      logoUrl,
      logoPath,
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
    let logoPath = currentBrand.logoPath;
    
    // Si hay nuevo logo, eliminar el anterior y subir el nuevo
    if (logoFile) {
      if (currentBrand.logoPath) {
        await deleteBrandLogo(currentBrand.logoPath);
      }
      const uploadResult = await uploadBrandLogo(logoFile, brandData.name);
      logoUrl = uploadResult.url;
      logoPath = uploadResult.path;
    }
    
    const updatedBrand = {
      name: brandData.name,
      slug: brandData.slug || brandData.name.toLowerCase().replace(/\s+/g, "-"),
      description: brandData.description || "",
      logoUrl,
      logoPath,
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
    
    // Eliminar logo del Storage
    if (brand.logoPath) {
      await deleteBrandLogo(brand.logoPath);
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

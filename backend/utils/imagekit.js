import ImageKit from "imagekit";
import dotenv from "dotenv";

dotenv.config();

// Created on first use rather than at import time: the ImageKit SDK throws
// when a key is missing, and doing that at import would take down the whole
// API (including public pages) instead of only the upload routes.
let imagekit = null;

const getImageKit = () => {
  if (imagekit) return imagekit;

  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } =
    process.env;

  if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY || !IMAGEKIT_URL_ENDPOINT) {
    throw new Error("ImageKit is not configured");
  }

  imagekit = new ImageKit({
    publicKey: IMAGEKIT_PUBLIC_KEY,
    privateKey: IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: IMAGEKIT_URL_ENDPOINT,
  });

  return imagekit;
};

// Upload file buffer to ImageKit
export const uploadToImageKit = async (
  fileBuffer,
  fileName,
  folder = "portfolio"
) => {
  try {
    const result = await getImageKit().upload({
      file: fileBuffer, // required
      fileName: fileName, // required
      folder,
      useUniqueFileName: true,
      tags: ["portfolio"],
    });
    return result;
  } catch (error) {
    console.error("ImageKit upload error:", error.message);
    throw error;
  }
};

// Delete file from ImageKit
export const deleteFromImageKit = async (fileId) => {
  try {
    await getImageKit().deleteFile(fileId);
  } catch (error) {
    console.error("Error deleting from ImageKit:", error.message);
  }
};

// Get authentication parameters for client-side upload
export const getImageKitAuthParams = () => {
  return getImageKit().getAuthenticationParameters();
};

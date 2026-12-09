import { v2 as cloudinary } from "cloudinary";
import type { ImageStorage } from "@/lib/storage";

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export const cloudinaryStorage: ImageStorage = {
  async upload(input) {
    if (!/^[a-z0-9]+$/i.test(input.businessId)) {
      throw new Error("Invalid business folder.");
    }
    configureCloudinary();
    const folder = `businesses/${input.businessId}`;
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: "image" },
          (error, uploaded) => {
            if (error || !uploaded) {
              reject(error ?? new Error("Upload failed."));
              return;
            }
            resolve(uploaded);
          },
        );
        stream.end(input.data);
      },
    );
    return { url: result.secure_url, publicId: result.public_id };
  },

  async delete(publicId) {
    if (!publicId) return;
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  },
};

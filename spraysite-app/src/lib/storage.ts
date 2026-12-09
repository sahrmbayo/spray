/**
 * Image uploads go through this interface. Pages and actions never talk to
 * Cloudinary, S3, or the disk directly.
 *
 * The current implementation is Cloudinary (src/lib/cloudinary.ts). Files are
 * stored in a separate folder per business: businesses/<businessId>/.
 *
 * To swap providers, implement ImageStorage and change getImageStorage().
 * A local public/uploads driver or an S3 driver can replace Cloudinary
 * without changing product forms or tenant checks.
 */

export type StoredImage = {
  url: string;
  publicId: string;
};

export type ImageUpload = {
  businessId: string;
  data: Buffer;
  filename: string;
  contentType: string;
};

export interface ImageStorage {
  upload(input: ImageUpload): Promise<StoredImage>;
  delete(publicId: string): Promise<void>;
}

let defaultStorage: ImageStorage | null = null;

export async function getImageStorage(): Promise<ImageStorage> {
  if (!defaultStorage) {
    const mod = await import("@/lib/cloudinary");
    defaultStorage = mod.cloudinaryStorage;
  }
  return defaultStorage;
}

export async function uploadImageForBusiness(options: {
  sessionBusinessId: string;
  clientBusinessId?: string | null;
  file: {
    data: Buffer;
    filename: string;
    contentType: string;
  };
  storage?: ImageStorage;
}): Promise<StoredImage> {
  const storage = options.storage ?? (await getImageStorage());
  return storage.upload({
    businessId: options.sessionBusinessId,
    data: options.file.data,
    filename: options.file.filename,
    contentType: options.file.contentType,
  });
}

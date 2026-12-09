export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export type AcceptedImageType = "image/jpeg" | "image/png" | "image/webp";

export function detectImageType(data: Buffer): AcceptedImageType | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    data.length >= 12 &&
    data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function imageValidationError(data: Buffer) {
  if (data.length === 0) return "Choose a photo.";
  if (data.length > MAX_IMAGE_BYTES) return "Photos must be 5 MB or smaller.";
  if (!detectImageType(data)) return "Use a JPG, PNG, or WebP photo.";
  return null;
}

export type UploadedImageFile = {
  data: Buffer;
  filename: string;
  contentType: string;
};

export type ReadImageResult =
  | { ok: true; file: UploadedImageFile | null }
  | { ok: false; error: string };

export async function readFormImage(entry: FormDataEntryValue | null): Promise<ReadImageResult> {
  if (!(entry instanceof File) || entry.size === 0) {
    return { ok: true, file: null };
  }
  if (entry.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Photos must be 5 MB or smaller." };
  }
  const data = Buffer.from(await entry.arrayBuffer());
  const contentType = detectImageType(data);
  if (!contentType) {
    return { ok: false, error: "Use a JPG, PNG, or WebP photo." };
  }
  return {
    ok: true,
    file: {
      data,
      filename: entry.name || "upload",
      contentType,
    },
  };
}

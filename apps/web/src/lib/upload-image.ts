import { ApiError, apiFetch } from "@/lib/api";

type UploadSignature = {
  timestamp: number;
  folder: string;
  signature: string;
  apiKey: string;
  cloudName: string;
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export async function uploadImageToCloudinary(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 10 MB or smaller.");
  }

  let signaturePayload: { upload: UploadSignature };
  try {
    signaturePayload = await apiFetch<{ upload: UploadSignature }>("/api/media/signature");
  } catch (err) {
    if (err instanceof ApiError && (err.status === 503 || err.code === "MEDIA_NOT_CONFIGURED")) {
      throw new Error(
        "Image uploads are not configured. Add Cloudinary credentials to the API .env.",
      );
    }
    throw err instanceof Error ? err : new Error("Could not get upload signature");
  }

  const { upload } = signaturePayload;
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", upload.apiKey);
  body.append("timestamp", String(upload.timestamp));
  body.append("signature", upload.signature);
  body.append("folder", upload.folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${upload.cloudName}/image/upload`,
    { method: "POST", body },
  );

  const data = (await response.json().catch(() => ({}))) as {
    secure_url?: string;
    error?: { message?: string };
  };

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message ?? "Image upload failed");
  }

  return data.secure_url;
}

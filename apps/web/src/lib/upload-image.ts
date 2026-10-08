import { ApiError, apiFetch } from "@/lib/api";

type UploadSignature = {
  timestamp: number;
  folder: string;
  signature: string;
  apiKey: string;
  cloudName: string;
};

export type UploadProgressPhase = "preparing" | "uploading" | "processing";

export type UploadProgressUpdate = {
  phase: UploadProgressPhase;
  /** 0–100 while phase is `uploading` and length is known */
  percent?: number;
  message: string;
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type CloudinaryUploadResponse = {
  secure_url?: string;
  error?: { message?: string };
};

function postCloudinaryWithProgress(
  url: string,
  body: FormData,
  onUploadProgress: (percent: number) => void,
): Promise<CloudinaryUploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && event.total > 0) {
        onUploadProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    });
    xhr.addEventListener("load", () => {
      let data: CloudinaryUploadResponse = {};
      try {
        data = JSON.parse(xhr.responseText) as CloudinaryUploadResponse;
      } catch {
        reject(new Error("Image upload failed"));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
        return;
      }
      reject(new Error(data.error?.message ?? "Image upload failed"));
    });
    xhr.addEventListener("error", () => reject(new Error("Image upload failed")));
    xhr.addEventListener("abort", () => reject(new Error("Upload cancelled")));
    xhr.open("POST", url);
    xhr.send(body);
  });
}

export async function uploadImageToCloudinary(
  file: File,
  onProgress?: (update: UploadProgressUpdate) => void,
): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 10 MB or smaller.");
  }

  onProgress?.({
    phase: "preparing",
    message: "Preparing upload…",
  });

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

  onProgress?.({
    phase: "uploading",
    percent: 0,
    message: "Uploading image…",
  });

  const data = await postCloudinaryWithProgress(
    `https://api.cloudinary.com/v1_1/${upload.cloudName}/image/upload`,
    body,
    (percent) => {
      onProgress?.({
        phase: "uploading",
        percent,
        message: `Uploading image… ${percent}%`,
      });
    },
  );

  onProgress?.({
    phase: "processing",
    message: "Adding image to your article…",
  });

  if (!data.secure_url) {
    throw new Error(data.error?.message ?? "Image upload failed");
  }

  return data.secure_url;
}

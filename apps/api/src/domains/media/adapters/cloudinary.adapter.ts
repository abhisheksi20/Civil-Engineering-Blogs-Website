import { v2 as cloudinary } from "cloudinary";
import { env } from "../../../config/env.js";
import { AppError } from "../../../shared/errors/app-error.js";
import type { MediaStorage } from "../ports/media-storage.port.js";

export class CloudinaryMediaStorage implements MediaStorage {
  constructor() {
    if (this.isConfigured()) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true,
      });
    }
  }

  isConfigured(): boolean {
    return Boolean(
      env.CLOUDINARY_CLOUD_NAME &&
        env.CLOUDINARY_API_KEY &&
        env.CLOUDINARY_API_SECRET,
    );
  }

  createSignedUploadParams(folder = env.CLOUDINARY_FOLDER) {
    if (!this.isConfigured()) {
      throw new AppError(
        503,
        "Cloudinary is not configured",
        "MEDIA_NOT_CONFIGURED",
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      env.CLOUDINARY_API_SECRET,
    );

    return {
      timestamp,
      folder,
      signature,
      apiKey: env.CLOUDINARY_API_KEY,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
    };
  }
}

export const mediaStorage: MediaStorage = new CloudinaryMediaStorage();

export type MediaAsset = {
  publicId: string;
  url: string;
  width?: number;
  height?: number;
};

export interface MediaStorage {
  isConfigured(): boolean;
  createSignedUploadParams(folder?: string): {
    timestamp: number;
    folder: string;
    signature: string;
    apiKey: string;
    cloudName: string;
  };
}

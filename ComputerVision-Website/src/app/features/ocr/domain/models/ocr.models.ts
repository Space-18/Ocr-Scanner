export interface BoundingBox {
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface TextRegion {
  text: string | null;
  confidence: number;
  boundingBox: BoundingBox;
}

export interface OcrResult {
  fullText: string | null;
  confidence: number;
  regions: TextRegion[] | null;
  engineVersion: string | null;
}

export interface HealthCheck {
  healthy: boolean;
  engineVersion: string | null;
}

export enum ImageFormat {
  Unspecified = 0,
  Jpeg = 1,
  Png = 2,
  Tiff = 3,
  Webp = 4,
}

export type ImageSource = 'camera' | 'files';

export interface OcrExtractRequest {
  image: Blob;
  language?: string;
  format?: ImageFormat;
}

export interface CaptureData {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export interface SelectedFile {
  file: File;
  previewUrl: string;
  format: ImageFormat;
  width: number;
  height: number;
}

export interface FileOcrResult {
  filename: string;
  previewUrl: string;
  imageWidth: number;
  imageHeight: number;
  result: OcrResult;
}

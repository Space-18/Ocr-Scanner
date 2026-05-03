import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';
import {
  OcrResult,
  HealthCheck,
  OcrExtractRequest,
  ImageFormat,
} from '../../domain/models/ocr.models';

@Injectable({ providedIn: 'root' })
export class OcrApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private readonly paths = environment.ocr;

  extractText(request: OcrExtractRequest): Observable<OcrResult> {
    const form = new FormData();
    form.append('image', request.image, 'capture.jpg');
    form.append('language', request.language ?? this.paths.defaultLanguage);
    form.append('format', String(request.format ?? this.paths.defaultFormat));

    return this.http.post<OcrResult>(
      `${this.baseUrl}${this.paths.extractTextPath}`,
      form
    );
  }

  extractTextBatch(
    blobs: Blob[],
    language: string,
    format: ImageFormat = ImageFormat.Unspecified
  ): Observable<OcrResult[]> {
    const form = new FormData();
    blobs.forEach((blob, i) => form.append('images', blob, `image_${i}`));
    form.append('language', language);
    form.append('format', String(format));

    return this.http.post<OcrResult[]>(
      `${this.baseUrl}${this.paths.extractTextBatchPath}`,
      form
    );
  }

  checkHealth(): Observable<HealthCheck> {
    return this.http.get<HealthCheck>(
      `${this.baseUrl}${this.paths.healthPath}`
    );
  }
}

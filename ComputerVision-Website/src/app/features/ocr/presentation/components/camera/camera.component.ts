import {
  Component,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  output,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CaptureData } from '../../../domain/models/ocr.models';

@Component({
  selector: 'app-camera',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './camera.component.html',
  styleUrl: './camera.component.scss',
})
export class CameraComponent implements AfterViewInit, OnDestroy {
  @ViewChild('videoEl') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasEl') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly captured = output<CaptureData>();

  stream = signal<MediaStream | null>(null);
  cameraError = signal<string | null>(null);
  isLoading = signal(true);
  capturedDataUrl = signal<string | null>(null);
  showLive = signal(true);
  facingMode = signal<'environment' | 'user'>('environment');

  async ngAfterViewInit(): Promise<void> {
    await this.startCamera();
  }

  ngOnDestroy(): void {
    this.stopStream();
  }

  async startCamera(): Promise<void> {
    this.stopStream();
    this.isLoading.set(true);
    this.cameraError.set(null);
    this.showLive.set(true);
    this.capturedDataUrl.set(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: this.facingMode(),
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      this.stream.set(mediaStream);
      this.videoRef.nativeElement.srcObject = mediaStream;
      this.isLoading.set(false);
    } catch (err: unknown) {
      this.cameraError.set(this.resolveError(err));
      this.isLoading.set(false);
    }
  }

  async flipCamera(): Promise<void> {
    this.facingMode.set(
      this.facingMode() === 'environment' ? 'user' : 'environment'
    );
    await this.startCamera();
  }

  capturePhoto(): void {
    const video = this.videoRef?.nativeElement;
    const canvas = this.canvasRef?.nativeElement;
    if (!video || !canvas || video.readyState < 2) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d')!;

    if (this.facingMode() === 'user') {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    this.capturedDataUrl.set(dataUrl);
    this.showLive.set(false);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          this.captured.emit({ blob, dataUrl, width, height });
        }
      },
      'image/jpeg',
      0.92
    );
  }

  retake(): void {
    this.capturedDataUrl.set(null);
    this.showLive.set(true);
    if (this.videoRef?.nativeElement && this.stream()) {
      this.videoRef.nativeElement.srcObject = this.stream();
    }
  }

  private stopStream(): void {
    this.stream()
      ?.getTracks()
      .forEach((t) => t.stop());
    this.stream.set(null);
  }

  private resolveError(err: unknown): string {
    if (err instanceof DOMException) {
      if (err.name === 'NotAllowedError')
        return 'Permiso de cámara denegado. Por favor permite el acceso a la cámara en tu navegador.';
      if (err.name === 'NotFoundError')
        return 'No se encontró ninguna cámara en este dispositivo.';
      if (err.name === 'NotReadableError')
        return 'La cámara está siendo usada por otra aplicación.';
    }
    return 'No se pudo acceder a la cámara.';
  }
}

import {
  Component,
  output,
  signal,
  computed,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';

import { SelectedFile, ImageFormat } from '../../../domain/models/ocr.models';

const ACCEPTED_MIME: Record<string, ImageFormat> = {
  'image/jpeg': ImageFormat.Jpeg,
  'image/png': ImageFormat.Png,
  'image/tiff': ImageFormat.Tiff,
  'image/webp': ImageFormat.Webp,
};

const ACCEPT_ATTR = Object.keys(ACCEPTED_MIME).join(',');

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatTooltipModule, MatChipsModule],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss',
})
export class FileUploadComponent {
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  readonly filesChanged = output<SelectedFile[]>();

  files = signal<SelectedFile[]>([]);
  isDragOver = signal(false);
  readonly acceptAttr = ACCEPT_ATTR;

  hasFiles = computed(() => this.files().length > 0);
  fileCount = computed(() => this.files().length);

  openPicker(): void {
    this.fileInputRef.nativeElement.click();
  }

  onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.addFiles(Array.from(input.files));
    }
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    this.addFiles(files);
  }

  removeFile(index: number): void {
    const current = this.files();
    URL.revokeObjectURL(current[index].previewUrl);
    const updated = current.filter((_, i) => i !== index);
    this.files.set(updated);
    this.filesChanged.emit(updated);
  }

  clearAll(): void {
    this.files().forEach((f) => URL.revokeObjectURL(f.previewUrl));
    this.files.set([]);
    this.filesChanged.emit([]);
  }

  formatLabel(format: ImageFormat): string {
    return ImageFormat[format] ?? 'Unknown';
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  canPreview(format: ImageFormat): boolean {
    return format !== ImageFormat.Tiff;
  }

  private addFiles(rawFiles: File[]): void {
    const valid = rawFiles.filter((f) => f.type in ACCEPTED_MIME);
    if (!valid.length) return;

    const entries = valid.map((f) => ({
      file: f,
      previewUrl: URL.createObjectURL(f),
      format: ACCEPTED_MIME[f.type],
      width: 0,
      height: 0,
    }));

    this.files.update((prev) => [...prev, ...entries]);
    this.filesChanged.emit(this.files());

    // Load dimensions async for non-TIFF files (TIFF not renderable by browser)
    entries.forEach((entry) => {
      if (entry.format === ImageFormat.Tiff) return;
      const img = new Image();
      img.onload = () => {
        this.files.update((prev) =>
          prev.map((f) =>
            f.previewUrl === entry.previewUrl
              ? { ...f, width: img.naturalWidth, height: img.naturalHeight }
              : f
          )
        );
        this.filesChanged.emit(this.files());
      };
      img.src = entry.previewUrl;
    });
  }
}

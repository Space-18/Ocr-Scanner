import {
  Component,
  inject,
  computed,
  signal,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { OcrResult, TextRegion } from '../../../domain/models/ocr.models';

export interface LensDialogData {
  imageUrl: string;
  result: OcrResult;
  imageWidth: number;
  imageHeight: number;
}

@Component({
  selector: 'app-lens-overlay-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './lens-overlay-dialog.component.html',
  styleUrl: './lens-overlay-dialog.component.scss',
})
export class LensOverlayDialogComponent {
  @ViewChild('imageEl') imageElRef!: ElementRef<HTMLImageElement>;

  readonly data: LensDialogData = inject(MAT_DIALOG_DATA);

  regions = computed(() => this.data.result.regions ?? []);
  selectedRegion = -1;

  /** Resolved after image loads — used as fallback when caller passes 0 */
  private naturalWidth = signal(this.data.imageWidth);
  private naturalHeight = signal(this.data.imageHeight);

  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!this.naturalWidth()) this.naturalWidth.set(img.naturalWidth);
    if (!this.naturalHeight()) this.naturalHeight.set(img.naturalHeight);
  }

  selectRegion(index: number): void {
    this.selectedRegion = this.selectedRegion === index ? -1 : index;
  }

  getRegionStyle(region: TextRegion): Record<string, string> {
    const b = region.boundingBox;

    // Normalized coordinates (0–1): API sent ratios relative to image size
    if (b.xMax <= 1 && b.yMax <= 1 && b.xMin >= 0 && b.yMin >= 0) {
      return {
        left:   `${b.xMin * 100}%`,
        top:    `${b.yMin * 100}%`,
        width:  `${(b.xMax - b.xMin) * 100}%`,
        height: `${(b.yMax - b.yMin) * 100}%`,
      };
    }

    // Pixel coordinates: convert to percentage using image natural dimensions
    const w = this.naturalWidth() || 1;
    const h = this.naturalHeight() || 1;
    return {
      left:   `${(b.xMin / w) * 100}%`,
      top:    `${(b.yMin / h) * 100}%`,
      width:  `${((b.xMax - b.xMin) / w) * 100}%`,
      height: `${((b.yMax - b.yMin) / h) * 100}%`,
    };
  }

  getConfidenceClass(confidence: number): string {
    if (confidence >= 0.8) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
  }
}

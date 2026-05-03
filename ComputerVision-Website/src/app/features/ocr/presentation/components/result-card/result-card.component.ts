import { Component, input, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { OcrResult } from '../../../domain/models/ocr.models';
import {
  LensOverlayDialogComponent,
  LensDialogData,
} from '../lens-overlay/lens-overlay-dialog.component';

@Component({
  selector: 'app-result-card',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatDividerModule,
    MatTooltipModule,
    MatChipsModule,
  ],
  templateUrl: './result-card.component.html',
  styleUrl: './result-card.component.scss',
})
export class ResultCardComponent {
  result = input.required<OcrResult>();
  filename = input<string | undefined>(undefined);
  imageUrl = input<string | undefined>(undefined);
  imageWidth = input<number>(0);
  imageHeight = input<number>(0);

  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  confidencePercent = computed(() =>
    Math.round((this.result().confidence ?? 0) * 100)
  );

  regionCount = computed(() => this.result().regions?.length ?? 0);

  confidenceColor = computed(() => {
    const pct = this.confidencePercent();
    if (pct >= 80) return 'primary';
    if (pct >= 50) return 'accent';
    return 'warn';
  });

  hasText = computed(() => !!this.result().fullText?.trim());

  canOpenLens = computed(
    () => !!this.imageUrl() && (this.result().regions?.length ?? 0) > 0
  );

  copyText(): void {
    navigator.clipboard.writeText(this.result().fullText ?? '').then(() => {
      this.snackBar.open('Texto copiado al portapapeles', '', {
        duration: 2000,
        horizontalPosition: 'center',
      });
    });
  }

  openLens(): void {
    const url = this.imageUrl();
    if (!url) return;

    const data: LensDialogData = {
      imageUrl: url,
      result: this.result(),
      imageWidth: this.imageWidth(),
      imageHeight: this.imageHeight(),
    };

    this.dialog.open(LensOverlayDialogComponent, {
      data,
      maxWidth: '95vw',
      maxHeight: '95vh',
      panelClass: 'lens-dialog',
    });
  }
}

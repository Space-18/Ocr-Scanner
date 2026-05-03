import {
  Component,
  signal,
  computed,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';

import { OcrApiService } from '../data/services/ocr-api.service';
import {
  CaptureData,
  FileOcrResult,
  ImageFormat,
  ImageSource,
  OcrResult,
  SelectedFile,
} from '../domain/models/ocr.models';
import { CameraComponent } from './components/camera/camera.component';
import { ResultCardComponent } from './components/result-card/result-card.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface Language {
  code: string;
  label: string;
}

@Component({
  selector: 'app-ocr-page',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatSidenavModule,
    MatListModule,
    MatDividerModule,
    FormsModule,
    CameraComponent,
    ResultCardComponent,
    FileUploadComponent,
  ],
  templateUrl: './ocr-page.component.html',
  styleUrl: './ocr-page.component.scss',
})
export class OcrPageComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  @ViewChild(FileUploadComponent) fileUpload?: FileUploadComponent;

  private readonly ocrApi = inject(OcrApiService);

  imageSource = signal<ImageSource | null>(null);
  capturedData = signal<CaptureData | null>(null);
  selectedFiles = signal<SelectedFile[]>([]);
  ocrResults = signal<FileOcrResult[] | null>(null);
  isScanning = signal(false);
  isCheckingHealth = signal(false);
  apiHealthy = signal<boolean | null>(null);
  selectedLanguage = 'eng';

  readonly languages: Language[] = [
    { code: 'eng', label: 'English' },
    { code: 'spa', label: 'Español' },
    { code: 'fra', label: 'Français' },
    { code: 'deu', label: 'Deutsch' },
    { code: 'por', label: 'Português' },
    { code: 'ita', label: 'Italiano' },
    { code: 'chi_sim', label: 'Chinese (Simplified)' },
    { code: 'jpn', label: 'Japanese' },
  ];

  canScan = computed(() => {
    if (this.isScanning()) return false;
    if (this.imageSource() === 'camera') return !!this.capturedData();
    if (this.imageSource() === 'files') return this.selectedFiles().length > 0;
    return false;
  });

  ngOnInit(): void {
    this.checkHealth();
  }

  retryHealth(): void {
    this.apiHealthy.set(null);
    this.resetState();
    this.checkHealth();
  }

  selectSource(source: ImageSource): void {
    if (this.imageSource() === source) {
      this.sidenav?.close();
      return;
    }
    this.resetState();
    this.imageSource.set(source);
    this.sidenav?.close();
  }

  onCapture(data: CaptureData): void {
    this.capturedData.set(data);
    this.ocrResults.set(null);
  }

  onFilesChanged(files: SelectedFile[]): void {
    this.selectedFiles.set(files);
    this.ocrResults.set(null);
  }

  scanImage(): void {
    if (!this.canScan()) return;

    this.isScanning.set(true);
    this.ocrResults.set(null);

    const source = this.imageSource();

    if (source === 'camera') {
      this.scanFromCamera();
    } else if (source === 'files') {
      this.scanFromFiles();
    }
  }

  toggleSidenav(): void {
    this.sidenav?.toggle();
  }

  private scanFromCamera(): void {
    const data = this.capturedData()!;
    this.ocrApi
      .extractText({ image: data.blob, language: this.selectedLanguage })
      .subscribe({
        next: (result) => {
          this.ocrResults.set([
            {
              filename: 'Captura',
              previewUrl: data.dataUrl,
              imageWidth: data.width,
              imageHeight: data.height,
              result,
            },
          ]);
          this.isScanning.set(false);
        },
        error: () => this.isScanning.set(false),
      });
  }

  private scanFromFiles(): void {
    const files = this.selectedFiles();

    const requests: Observable<FileOcrResult>[] = files.map((sf) => {
      return this.ocrApi
        .extractText({
          image: sf.file,
          language: this.selectedLanguage,
          format: sf.format,
        })
        .pipe(
          map(
            (result): FileOcrResult => ({
              filename: sf.file.name,
              previewUrl: sf.previewUrl,
              imageWidth: sf.width,
              imageHeight: sf.height,
              result,
            })
          )
        );
    });

    forkJoin(requests).subscribe({
      next: (results) => {
        this.ocrResults.set(results);
        this.isScanning.set(false);
      },
      error: () => this.isScanning.set(false),
    });
  }

  private resetState(): void {
    this.capturedData.set(null);
    this.ocrResults.set(null);
    this.selectedFiles.set([]);
    this.fileUpload?.clearAll();
  }

  private checkHealth(): void {
    this.isCheckingHealth.set(true);
    this.ocrApi.checkHealth().subscribe({
      next: (h) => {
        this.apiHealthy.set(h.healthy);
        this.isCheckingHealth.set(false);
      },
      error: () => {
        this.apiHealthy.set(false);
        this.isCheckingHealth.set(false);
      },
    });
  }
}

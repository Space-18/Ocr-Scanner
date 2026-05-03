import { Routes } from '@angular/router';

export const OCR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./presentation/ocr-page.component').then(
        (m) => m.OcrPageComponent
      ),
  },
];

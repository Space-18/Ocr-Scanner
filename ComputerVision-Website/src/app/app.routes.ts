import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'ocr',
    pathMatch: 'full',
  },
  {
    path: 'ocr',
    loadChildren: () =>
      import('./features/ocr/ocr.routes').then((m) => m.OCR_ROUTES),
  },
];

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Error inesperado. Intente nuevamente.';

      if (error.status === 0) {
        message =
          'No se puede conectar al servidor. Contacte al administrador.';
      } else if (error.status === 400) {
        message =
          error.error?.detail ?? error.error?.title ?? 'Solicitud inválida.';
      } else if (error.status >= 500) {
        message = 'Error en el servidor. Intente más tarde.';
      }

      snackBar.open(message, 'Cerrar', {
        duration: 6000,
        panelClass: 'error-snackbar',
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
      });

      return throwError(() => error);
    })
  );
};

// En Docker, nginx sirve la app y hace proxy de /api/ al servicio de la API.
// apiUrl vacío = rutas relativas → el browser llama al mismo host (nginx).
export const environment = {
  production: true,
  apiUrl: '',
  ocr: {
    extractTextPath: '/api/Ocr/extract-text',
    extractTextBatchPath: '/api/Ocr/extract-text-batch',
    healthPath: '/api/Ocr/health',
    defaultLanguage: 'eng',
    defaultFormat: 1,
  },
};

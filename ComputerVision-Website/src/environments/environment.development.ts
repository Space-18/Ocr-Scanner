export const environment = {
  production: false,
  apiUrl: 'https://localhost:7251',
  ocr: {
    extractTextPath: '/api/Ocr/extract-text',
    extractTextBatchPath: '/api/Ocr/extract-text-batch',
    healthPath: '/api/Ocr/health',
    defaultLanguage: 'eng',
    defaultFormat: 1,
  },
};

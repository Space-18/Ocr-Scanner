export const environment = {
  production: true,
  apiUrl: 'https://your-production-api.com',
  ocr: {
    extractTextPath: '/api/Ocr/extract-text',
    extractTextBatchPath: '/api/Ocr/extract-text-batch',
    healthPath: '/api/Ocr/health',
    defaultLanguage: 'eng',
    defaultFormat: 1,
  },
};

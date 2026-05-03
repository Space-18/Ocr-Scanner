# OCR Scanner — Computer Vision Web

Aplicación Angular 18 que permite extraer texto de imágenes mediante OCR, usando la cámara del dispositivo en tiempo real o cargando archivos locales. Consume la API `ApiGateway.Api` basada en Tesseract.

---

## Requisitos previos

| Herramienta | Versión mínima |
|---|---|
| Node.js | 18.x |
| npm | 9.x |
| Angular CLI | 18.x (`npm install -g @angular/cli@18`) |
| API OCR corriendo | `https://localhost:7251` |

---

## Ejecución local

### 1. Instalar dependencias

```bash
npm install
```

### 2. Levantar la API OCR

Asegúrate de que el proyecto `ApiGateway.Api` esté corriendo en `https://localhost:7251` antes de iniciar la web. La app verifica la salud del servicio al cargar y no activa la cámara si la API no responde.

### 3. Iniciar el servidor de desarrollo

```bash
npm start
# equivalente: ng serve
```

Abre `http://localhost:4200` en el navegador. El servidor recarga automáticamente al guardar cambios.

> **Certificado SSL:** la API usa HTTPS con certificado autofirmado en desarrollo. El navegador puede bloquearlo la primera vez — visita `https://localhost:7251/swagger` y acepta la excepción de seguridad antes de usar la app.

---

## Funcionalidades

- **Selección de fuente** — al cargar la página se elige entre cámara en vivo o subida de archivos.
- **Cámara en tiempo real** — acceso a cámara frontal/trasera con espejo automático para la frontal.
- **Subida de archivos** — drag & drop o selector; formatos soportados: `JPEG`, `PNG`, `TIFF`, `WebP`.
- **Extracción de texto OCR** — envía la imagen a la API y muestra el texto extraído con porcentaje de confianza.
- **Vista Lens** — superpone los bloques de texto detectados sobre la imagen original (al estilo Google Lens), con codificación por color según nivel de confianza.
- **Selector de idioma** — inglés, español, francés, alemán, portugués, italiano, chino simplificado, japonés.
- **Menú hamburguesa / FAB móvil** — cambia la fuente de imágenes sin recargar. En escritorio se abre un panel lateral; en móvil aparece un botón flotante en la esquina inferior derecha.

---

## Scripts disponibles

```bash
# Servidor de desarrollo (usa environment.development.ts → localhost:7251)
npm start

# Build de producción (usa environment.ts)
npm run build

# Build para Docker (usa environment.docker.ts → rutas relativas, nginx proxea)
npx ng build --configuration docker

# Ejecutar tests unitarios
npm test
```

---

## Entornos

| Archivo | Configuración | Cuándo se usa |
|---|---|---|
| `environment.development.ts` | `apiUrl: https://localhost:7251` | `ng serve` |
| `environment.ts` | `apiUrl: https://your-production-api.com` | `ng build` (producción) |
| `environment.docker.ts` | `apiUrl: ''` (nginx proxea) | build Docker |

Para cambiar la URL de la API en desarrollo edita `src/environments/environment.development.ts`.

---

## Estructura del proyecto

```
src/
├── environments/               # Configuración por entorno
├── app/
│   ├── core/
│   │   └── interceptors/       # httpErrorInterceptor — errores HTTP globales
│   └── features/
│       └── ocr/
│           ├── domain/models/  # Interfaces y enums (OcrResult, SelectedFile…)
│           ├── data/services/  # OcrApiService — llamadas HTTP al API
│           └── presentation/
│               ├── ocr-page.component          # Página principal
│               └── components/
│                   ├── camera/                 # Cámara en tiempo real
│                   ├── file-upload/            # Subida de archivos
│                   ├── result-card/            # Tarjeta de resultados OCR
│                   └── lens-overlay/           # Diálogo Vista Lens
```

---

## Despliegue con Docker

Ver [`docker-compose.yml`](docker-compose.yml) para la configuración completa.

```bash
# Construir imagen y levantar contenedor
docker-compose up --build -d

# Ver logs en tiempo real
docker-compose logs -f ocr-web

# Detener
docker-compose down
```

La variable de entorno `API_GATEWAY_URL` controla a dónde redirige nginx las peticiones `/api/`. Por defecto apunta a `https://host.docker.internal:7251` (la API corriendo en el equipo anfitrión).

```bash
# Apuntar a una API diferente sin reconstruir la imagen
API_GATEWAY_URL=https://mi-api.com docker-compose up -d
```

La app queda disponible en `http://localhost`.

---

## Endpoints del API consumidos

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/Ocr/health` | Verificación de disponibilidad |
| `POST` | `/api/Ocr/extract-text` | OCR sobre una imagen |
| `POST` | `/api/Ocr/extract-text-batch` | OCR sobre múltiples imágenes |














===================================ALTERNATIVE INFOMATION===================================
# ComputerVisionWebsite

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.21.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

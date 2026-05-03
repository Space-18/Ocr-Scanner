# OCR API Gateway

API Gateway para el proyecto OCR. Expone una REST API que recibe imágenes y delega el procesamiento al servicio **OCR Engine** via gRPC (`localhost:50051`).

## Arquitectura

```
Cliente HTTP
     │
     ▼
ApiGateway.Api          ← ASP.NET Core Web API (.NET 8) — proyecto de inicio
     │
     ▼
ApiGateway.Application  ← CQRS con MediatR + FluentValidation
     │
     ▼
ApiGateway.Infrastructure ← Cliente gRPC que consume OCR Engine
     │
     ▼
OCR Engine (gRPC)       ← Servicio externo en localhost:50051
```

### Proyectos

| Proyecto | Descripción |
|---|---|
| `ApiGateway.Domain` | Enums e interfaces de dominio |
| `ApiGateway.Application` | Commands, Queries, Validators, DTOs |
| `ApiGateway.Infrastructure` | Cliente gRPC generado desde `ocr.proto` |
| `ApiGateway.Api` | Controllers, Middleware, Program.cs |

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/ocr/extract-text` | Extrae texto de una imagen (`multipart/form-data`) |
| `POST` | `/api/ocr/extract-text-batch` | Extrae texto de múltiples imágenes |
| `GET` | `/api/ocr/health` | Verifica estado del OCR Engine |

### Body — `POST /api/ocr/extract-text`

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `image` | `file` | Sí | Imagen a procesar (máx. 10 MB) |
| `language` | `string` | No | Código de idioma (ej. `eng`, `spa`). Default: `eng` |
| `format` | `int` | No | Formato: `0`=Auto, `1`=JPEG, `2`=PNG, `3`=TIFF, `4`=WebP |

### Body — `POST /api/ocr/extract-text-batch`

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `images` | `file[]` | Sí | Hasta 10 imágenes (máx. 10 MB cada una) |
| `language` | `string` | No | Código de idioma compartido para el batch |
| `format` | `int` | No | Formato de imagen |

## Requisitos previos

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (solo para ejecución en contenedor)
- OCR Engine corriendo en `localhost:50051`

## Ejecución local

### 1. Clonar y restaurar dependencias

```bash
git clone <repo-url>
cd Api-Gateway
dotnet restore
```

### 2. Verificar configuración

Revisa `src/ApiGateway.Api/appsettings.Development.json`. Los valores por defecto son:

```json
{
  "OcrEngine": {
    "Address": "http://localhost:50051"
  },
  "Cors": {
    "AllowedOrigins": [ "http://localhost:4200" ],
    "AllowedMethods": [ "GET", "POST" ]
  }
}
```

Modifica `OcrEngine:Address` si el OCR Engine corre en otro puerto.

### 3. Ejecutar

```bash
dotnet run --project src/ApiGateway.Api/ApiGateway.Api.csproj
```

La API estará disponible en:
- `http://localhost:5000`
- `https://localhost:5001`

Swagger UI disponible en: `http://localhost:5000/swagger`

## Ejecución con Docker

### Development

```bash
# docker-compose.override.yml se aplica automáticamente
docker compose up
```

El contenedor apunta al OCR Engine en `host.docker.internal:50051` (el host local).

### UAT

```bash
docker compose --env-file .env.uat up -d
```

### Production

```bash
docker compose --env-file .env.production up -d
```

### Variables de entorno disponibles

| Variable | Descripción | Ejemplo |
|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | Entorno de ejecución | `Development`, `UAT`, `Production` |
| `OcrEngine__Address` | Dirección gRPC del OCR Engine | `http://ocr-engine:50051` |
| `Cors__AllowedOrigins__0` | Origen permitido en CORS | `https://myapp.com` |

> Las variables de entorno con `__` (doble underscore) sobreescriben secciones anidadas del `appsettings.json`.

## Estructura de archivos de configuración

```
appsettings.json              ← Base: solo Logging y AllowedHosts
appsettings.Development.json  ← localhost:50051, localhost:4200
appsettings.UAT.json          ← URLs de UAT (actualizar antes de deploy)
appsettings.Production.json   ← URLs de producción (actualizar antes de deploy)
.env.uat                      ← Variables para docker compose en UAT
.env.production               ← Variables para docker compose en Production
```

## Validaciones

FluentValidation corre en el pipeline de MediatR. Errores retornan `HTTP 400`:

```json
{
  "errors": {
    "Image": ["Image must not exceed 10 MB."],
    "Language": ["Language is required."]
  }
}
```

## Build

```bash
dotnet build
```

## Proto

El archivo `ocr.proto` está en `src/ApiGateway.Infrastructure/Proto/ocr.proto`. Es una copia del proto del OCR Engine. Si el contrato cambia, reemplaza el archivo y recompila — Grpc.Tools regenera el cliente automáticamente.
IN_1, etc. en el compose














===================================ALTERNATIVE INFOMATION===================================
Comandos por entorno:                                                                                                                
  # Development (override se aplica automático)                                                                                          docker compose up

  # UAT
  docker compose --env-file .env.uat up -d

  # Production
  docker compose --env-file .env.production up -d

  Estructura de archivos:
  Api-Gateway/
  ├── Dockerfile
  ├── .dockerignore
  ├── docker-compose.yml          ← base (Production por defecto)
  ├── docker-compose.override.yml ← Dev: apunta a host.docker.internal:50051
  ├── .env.uat
  └── .env.production

  Puntos clave:

  - docker-compose.override.yml se aplica automático en docker compose up sin flags — cubre Development
  - Variables de entorno usan __ (doble underscore) como separador — override de appsettings.json por ASP.NET Core
  - host.docker.internal permite al contenedor alcanzar el OCR Engine corriendo en el host en dev
  - extra_hosts: host-gateway es necesario en Linux; en Docker Desktop Windows/Mac ya funciona solo
  - CORS_ORIGIN_0 controla un solo origen; si necesitas varios agrega CORS_ORIGIN_1, etc. en el compose
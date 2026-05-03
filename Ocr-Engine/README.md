# OCR Engine — gRPC Microservice

Microservicio de extracción de texto desde imágenes. Expone una API gRPC consumible por otros servicios. Motor OCR inicial: PaddleOCR (reemplazable vía patrón estrategia).

## Requisitos

- Python 3.11.4
- Windows 10/11 (para desarrollo local)
- Docker (para despliegue)

---

## Instalación local (primera vez)

### 1. Crear y activar entorno virtual

```powershell
python -m venv venv
venv\Scripts\Activate.ps1
```

### 2. Instalar dependencias runtime

```powershell
pip install -r requirements.txt
```

### 3. Instalar grpcio-tools para generación de proto

Se instala sin dependencias para evitar conflicto con `protobuf==3.20.2`:

```powershell
pip install grpcio-tools==1.62.1 --no-deps
```

### 4. Generar archivos protobuf

```powershell
.\scripts\generate_proto.ps1
```

Genera `src/transport/generated/ocr_pb2.py` y `ocr_pb2_grpc.py`.

---

## Ejecución local

```powershell
# Activar venv (si no está activo)
venv\Scripts\Activate.ps1

# Variables de entorno obligatorias
$env:PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION = "python"
$env:PYTHONPATH = ".\src"

# Arrancar servidor
python src\main.py
```

### Salida esperada

```
{"level": "INFO", "message": "Warming up OCR model..."}
{"level": "INFO", "message": "PaddleOCR model warmed up"}
{"level": "INFO", "message": "DynamicBatchProcessor started (max_batch=8, max_wait_ms=20, queue=256)"}
{"level": "INFO", "message": "gRPC server listening on [::]:50051"}
```

El servidor queda escuchando en el puerto `50051`. Detener con `Ctrl+C`.

> **Primera ejecución:** PaddleOCR descarga los modelos automáticamente (~25 MB). Se cachean en `C:\Users\<usuario>\.paddleocr\` y no se vuelven a descargar.

---

## Ejecución con Docker

```bash
docker compose up --build
```

Para escalar horizontalmente:

```bash
docker compose up --build --scale ocr-engine=4
```

---

## Configuración

Variables de entorno disponibles:

| Variable | Default | Descripción |
|---|---|---|
| `GRPC_PORT` | `50051` | Puerto del servidor gRPC |
| `OCR_LANGUAGE` | `en` | Idioma OCR (`en`, `es`, `ch`, `fr`, etc.) |
| `USE_GPU` | `false` | Activar inferencia GPU |
| `THREAD_WORKERS` | `4` | Hilos del executor para PaddleOCR |
| `MAX_MESSAGE_SIZE_MB` | `50` | Tamaño máximo de mensaje gRPC |
| `ENABLE_DYNAMIC_BATCHING` | `true` | Activar batching dinámico |
| `BATCH_MAX_SIZE` | `8` | Máximo de imágenes por batch |
| `BATCH_MAX_WAIT_MS` | `20` | Tiempo máximo de espera para formar batch |
| `BATCH_MAX_QUEUE` | `256` | Capacidad máxima de la cola |
| `LOG_LEVEL` | `INFO` | Nivel de logging |
| `PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION` | — | Poner `python` en Windows (obligatorio) |

---

## Estructura del proyecto

```
Ocr-Engine/
├── proto/
│   └── ocr.proto                     # Contrato gRPC
├── src/
│   ├── config.py                     # Configuración vía variables de entorno
│   ├── main.py                       # Entrypoint
│   ├── domain/
│   │   ├── entities.py               # OCRResult, TextRegion, BoundingBox
│   │   └── interfaces.py             # OCREngine (interfaz, patrón estrategia)
│   ├── application/
│   │   ├── ocr_service.py            # Caso de uso: extract_text
│   │   └── batch_processor.py        # DynamicBatchProcessor
│   ├── infrastructure/
│   │   └── adapters/
│   │       └── paddleocr_adapter.py  # Implementación PaddleOCR
│   └── transport/
│       ├── grpc_server.py            # Servicer gRPC
│       └── generated/                # Generado por protoc (no versionar)
├── scripts/
│   └── generate_proto.ps1            # Generador de código protobuf (Windows)
├── Dockerfile
├── docker-compose.yml
├── requirements.txt                  # Dependencias runtime
└── requirements-build.txt            # Dependencias de build (grpcio-tools)
```

---

## API gRPC

Definida en `proto/ocr.proto`. Tres operaciones:

| RPC | Descripción |
|---|---|
| `ExtractText` | Extrae texto de una imagen |
| `ExtractTextBatch` | Procesa múltiples imágenes en un solo request |
| `HealthCheck` | Verifica disponibilidad del servicio |

### Request `ExtractText`

```protobuf
message ExtractTextRequest {
  bytes image = 1;       // Imagen en bytes (JPEG, PNG, TIFF, WEBP)
  string language = 2;   // Idioma (opcional, default: "en")
  ImageFormat format = 3;
}
```

### Response `ExtractTextResponse`

```protobuf
message ExtractTextResponse {
  string full_text = 1;            // Texto completo extraído
  float confidence = 2;            // Confianza promedio (0.0 - 1.0)
  repeated TextRegion regions = 3; // Regiones con bounding boxes
  string engine_version = 4;
}
```

---

## Reemplazar el motor OCR

1. Crear `src/infrastructure/adapters/nuevo_adapter.py`
2. Heredar de `OCREngine` (`domain/interfaces.py`)
3. Implementar `extract()`, `get_version()` y opcionalmente `extract_batch()`
4. Cambiar una línea en `main.py`:

```python
engine = NuevoAdapter(...)
```

Sin cambios en capas de aplicación, dominio ni transporte.

---

## Solución de problemas

**`TypeError: Descriptors cannot be created directly`**
```powershell
$env:PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION = "python"
```

**`ModuleNotFoundError: No module named 'transport'`**
```powershell
$env:PYTHONPATH = ".\src"
```

**Archivos `_pb2` no existen**
```powershell
.\scripts\generate_proto.ps1
```
on"

  _pb2 no existe → regenerar proto:
  .\scripts\generate_proto.ps1














===================================ALTERNATIVE INFOMATION===================================
Requisitos previos (ya hechos, no repetir)

  - Python 3.11 ✓                                                                                                         - venv creado ✓
  - dependencias instaladas ✓                                                                                             - proto generado ✓
  - modelos descargados ✓

  ---
  Arranque normal (cada vez)

  # 1. Activar venv
  cd C:\Users\Nicolas\source\repos\Ocr-Project\Ocr-Engine
  venv\Scripts\Activate.ps1

  # 2. Variables de entorno
  $env:PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION = "python"
  $env:PYTHONPATH = ".\src"

  # 3. Lanzar servidor
  python src\main.py

  Salida esperada:
  {"level": "INFO", "message": "Warming up OCR model..."}
  {"level": "INFO", "message": "PaddleOCR model warmed up"}
  {"level": "INFO", "message": "DynamicBatchProcessor started ..."}
  {"level": "INFO", "message": "gRPC server listening on [::]:50051"}

  ---
  Primera vez (setup desde cero)

  # 1. Crear venv
  python -m venv venv
  venv\Scripts\Activate.ps1

  # 2. Instalar dependencias runtime
  pip install -r requirements.txt

  # 3. Instalar grpcio-tools para codegen (sin deps, evita conflicto protobuf)
  pip install grpcio-tools==1.62.1 --no-deps

  # 4. Generar archivos proto
  .\scripts\generate_proto.ps1

  # 5. Variables de entorno + arranque
  $env:PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION = "python"
  $env:PYTHONPATH = ".\src"
  python src\main.py

  ---
  Referencia rápida

  ┌─────────────────────┬───────────────────────────────────────────────┐
  │         Qué         │                     Valor                     │
  ├─────────────────────┼───────────────────────────────────────────────┤
  │ Puerto gRPC         │ 50051                                         │
  ├─────────────────────┼───────────────────────────────────────────────┤
  │ Env var obligatoria │ PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION=python │
  ├─────────────────────┼───────────────────────────────────────────────┤
  │ Modelos cacheados   │ C:\Users\Nicolas\.paddleocr\                  │
  ├─────────────────────┼───────────────────────────────────────────────┤
  │ Regenerar proto     │ .\scripts\generate_proto.ps1                  │
  ├─────────────────────┼───────────────────────────────────────────────┤
  │ Detener servidor    │ Ctrl+C                                        │
  └─────────────────────┴───────────────────────────────────────────────┘

  ---
  Problemas frecuentes

  ModuleNotFoundError: No module named 'transport' → falta PYTHONPATH:
  $env:PYTHONPATH = ".\src"

  TypeError: Descriptors cannot be created directly → falta env var:
  $env:PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION = "python"

  _pb2 no existe → regenerar proto:
  .\scripts\generate_proto.ps1
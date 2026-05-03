import os
from dataclasses import dataclass, field


@dataclass
class Config:
    grpc_host: str = field(default_factory=lambda: os.getenv("GRPC_HOST", "[::]"))
    grpc_port: int = field(default_factory=lambda: int(os.getenv("GRPC_PORT", "50051")))
    ocr_language: str = field(default_factory=lambda: os.getenv("OCR_LANGUAGE", "en"))
    use_gpu: bool = field(default_factory=lambda: os.getenv("USE_GPU", "false").lower() == "true")
    thread_workers: int = field(default_factory=lambda: int(os.getenv("THREAD_WORKERS", "4")))
    max_message_size_mb: int = field(default_factory=lambda: int(os.getenv("MAX_MESSAGE_SIZE_MB", "50")))
    log_level: str = field(default_factory=lambda: os.getenv("LOG_LEVEL", "INFO"))
    enable_dynamic_batching: bool = field(
        default_factory=lambda: os.getenv("ENABLE_DYNAMIC_BATCHING", "true").lower() == "true"
    )
    batch_max_size: int = field(default_factory=lambda: int(os.getenv("BATCH_MAX_SIZE", "8")))
    batch_max_wait_ms: int = field(default_factory=lambda: int(os.getenv("BATCH_MAX_WAIT_MS", "20")))
    batch_max_queue: int = field(default_factory=lambda: int(os.getenv("BATCH_MAX_QUEUE", "256")))


config = Config()

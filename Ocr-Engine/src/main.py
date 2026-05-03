import asyncio
import json
import logging
import sys
from typing import Optional

import grpc
from grpc import aio

from application.batch_processor import DynamicBatchProcessor
from application.ocr_service import OCRApplicationService
from config import config
from infrastructure.adapters.paddleocr_adapter import PaddleOCRAdapter
from transport.generated import ocr_pb2_grpc
from transport.grpc_server import OCRServicer


class _JSONFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload)


def _setup_logging() -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(_JSONFormatter())
    logging.root.handlers = [handler]
    logging.root.setLevel(config.log_level)
    logging.getLogger("ppocr").setLevel(logging.WARNING)


async def serve() -> None:
    _setup_logging()
    logger = logging.getLogger(__name__)

    engine = PaddleOCRAdapter(
        language=config.ocr_language,
        use_gpu=config.use_gpu,
        thread_workers=config.thread_workers,
    )

    logger.info("Warming up OCR model...")
    await asyncio.get_event_loop().run_in_executor(None, engine.warm_up)

    batch_processor: Optional[DynamicBatchProcessor] = None
    if config.enable_dynamic_batching:
        batch_processor = DynamicBatchProcessor(
            engine=engine,
            max_batch_size=config.batch_max_size,
            max_wait_ms=config.batch_max_wait_ms,
            max_queue_size=config.batch_max_queue,
        )
        batch_processor.start()

    app_service = OCRApplicationService(engine=engine, batch_processor=batch_processor)
    servicer = OCRServicer(service=app_service)

    max_bytes = config.max_message_size_mb * 1024 * 1024
    server = aio.server(
        options=[
            ("grpc.max_receive_message_length", max_bytes),
            ("grpc.max_send_message_length", max_bytes),
            ("grpc.keepalive_time_ms", 30_000),
            ("grpc.keepalive_timeout_ms", 10_000),
            ("grpc.keepalive_permit_without_calls", 1),
        ]
    )
    ocr_pb2_grpc.add_OCRServiceServicer_to_server(servicer, server)

    listen_addr = f"{config.grpc_host}:{config.grpc_port}"
    server.add_insecure_port(listen_addr)

    await server.start()
    logger.info("gRPC server listening on %s", listen_addr)

    try:
        await server.wait_for_termination()
    except KeyboardInterrupt:
        logger.info("Shutdown signal received")
    finally:
        if batch_processor is not None:
            await batch_processor.stop()
        await server.stop(grace=5)
        logger.info("Server stopped")


if __name__ == "__main__":
    asyncio.run(serve())

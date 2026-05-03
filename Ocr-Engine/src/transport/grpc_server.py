import asyncio
import logging

import grpc

from application.ocr_service import OCRApplicationService
from domain.entities import OCRResult
from transport.generated import ocr_pb2, ocr_pb2_grpc

logger = logging.getLogger(__name__)


class OCRServicer(ocr_pb2_grpc.OCRServiceServicer):
    def __init__(self, service: OCRApplicationService) -> None:
        self._service = service

    async def ExtractText(
        self,
        request: ocr_pb2.ExtractTextRequest,
        context: grpc.aio.ServicerContext,
    ) -> ocr_pb2.ExtractTextResponse:
        try:
            result = await self._service.extract_text(
                image_bytes=request.image,
                language=request.language or "en",
            )
            return self._to_response(result)
        except asyncio.QueueFull:
            await context.abort(grpc.StatusCode.RESOURCE_EXHAUSTED, "Request queue full")
        except ValueError as exc:
            await context.abort(grpc.StatusCode.INVALID_ARGUMENT, str(exc))
        except RuntimeError as exc:
            logger.exception("OCR engine failure")
            await context.abort(grpc.StatusCode.INTERNAL, str(exc))

    async def ExtractTextBatch(
        self,
        request: ocr_pb2.ExtractTextBatchRequest,
        context: grpc.aio.ServicerContext,
    ) -> ocr_pb2.ExtractTextBatchResponse:
        pairs = [(req.image, req.language or "en") for req in request.requests]
        try:
            results = await self._service.extract_text_batch(pairs)
        except asyncio.QueueFull:
            await context.abort(grpc.StatusCode.RESOURCE_EXHAUSTED, "Request queue full")
            return

        responses = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                logger.error("Batch item %d failed: %s", i, result)
                responses.append(ocr_pb2.ExtractTextResponse())
            else:
                responses.append(self._to_response(result))

        return ocr_pb2.ExtractTextBatchResponse(responses=responses)

    async def HealthCheck(
        self,
        request: ocr_pb2.HealthCheckRequest,
        context: grpc.aio.ServicerContext,
    ) -> ocr_pb2.HealthCheckResponse:
        return ocr_pb2.HealthCheckResponse(
            healthy=True,
            engine_version=self._service.engine_version(),
        )

    @staticmethod
    def _to_response(result: OCRResult) -> ocr_pb2.ExtractTextResponse:
        return ocr_pb2.ExtractTextResponse(
            full_text=result.full_text,
            confidence=result.confidence,
            engine_version=result.engine_version,
            regions=[
                ocr_pb2.TextRegion(
                    text=r.text,
                    confidence=r.confidence,
                    bounding_box=ocr_pb2.BoundingBox(
                        x_min=r.bounding_box.x_min,
                        y_min=r.bounding_box.y_min,
                        x_max=r.bounding_box.x_max,
                        y_max=r.bounding_box.y_max,
                    ),
                )
                for r in result.regions
            ],
        )

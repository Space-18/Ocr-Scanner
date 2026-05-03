import asyncio
import io
import logging
import threading
from concurrent.futures import ThreadPoolExecutor
from typing import List, Tuple

import numpy as np
from PIL import Image, UnidentifiedImageError
from paddleocr import PaddleOCR

from domain.entities import BoundingBox, OCRResult, TextRegion
from domain.interfaces import OCREngine

logger = logging.getLogger(__name__)

_PADDLE_VERSION = "2.7"


class PaddleOCRAdapter(OCREngine):
    def __init__(
        self,
        language: str = "en",
        use_gpu: bool = False,
        thread_workers: int = 4,
    ) -> None:
        self._language = language
        self._engine = PaddleOCR(
            use_angle_cls=True,
            lang=language,
            use_gpu=use_gpu,
            show_log=False,
            enable_mkldnn=not use_gpu,
        )
        # Serialize model calls — PaddleOCR is not thread-safe on CPU
        self._lock = threading.Lock()
        self._executor = ThreadPoolExecutor(max_workers=thread_workers, thread_name_prefix="paddle")

    def warm_up(self) -> None:
        dummy = np.zeros((64, 256, 3), dtype=np.uint8)
        self._run_ocr(dummy)
        logger.info("PaddleOCR model warmed up")

    async def extract(self, image_bytes: bytes, language: str = "en") -> OCRResult:
        try:
            image = self._decode_image(image_bytes)
        except (UnidentifiedImageError, Exception) as exc:
            raise ValueError(f"Cannot decode image: {exc}") from exc

        loop = asyncio.get_event_loop()
        try:
            raw = await loop.run_in_executor(self._executor, lambda: self._run_ocr(image))
        except Exception as exc:
            raise RuntimeError(f"OCR engine error: {exc}") from exc

        return self._parse_result(raw)

    async def extract_batch(
        self, requests: List[Tuple[bytes, str]]
    ) -> List[OCRResult]:
        images: List[np.ndarray] = []
        for image_bytes, _ in requests:
            try:
                images.append(self._decode_image(image_bytes))
            except (UnidentifiedImageError, Exception) as exc:
                raise ValueError(f"Cannot decode image: {exc}") from exc

        loop = asyncio.get_event_loop()
        try:
            raw_results = await loop.run_in_executor(
                self._executor,
                lambda: self._run_ocr_batch(images),
            )
        except Exception as exc:
            raise RuntimeError(f"OCR batch error: {exc}") from exc

        return [self._parse_result(raw) for raw in raw_results]

    def get_version(self) -> str:
        return _PADDLE_VERSION

    def _run_ocr(self, image: np.ndarray) -> list:
        with self._lock:
            return self._engine.ocr(image, cls=True)

    def _run_ocr_batch(self, images: List[np.ndarray]) -> List[list]:
        with self._lock:
            return [self._engine.ocr(img, cls=True) for img in images]

    def _decode_image(self, image_bytes: bytes) -> np.ndarray:
        pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        return np.array(pil_image)

    def _parse_result(self, raw: list) -> OCRResult:
        if not raw or not raw[0]:
            return OCRResult(full_text="", confidence=0.0, regions=[], engine_version=_PADDLE_VERSION)

        regions: List[TextRegion] = []
        for line in raw[0]:
            box_points, (text, confidence) = line
            regions.append(
                TextRegion(
                    text=text,
                    confidence=float(confidence),
                    bounding_box=self._to_bbox(box_points),
                )
            )

        full_text = "\n".join(r.text for r in regions)
        avg_confidence = sum(r.confidence for r in regions) / len(regions)

        return OCRResult(
            full_text=full_text,
            confidence=avg_confidence,
            regions=regions,
            engine_version=_PADDLE_VERSION,
        )

    @staticmethod
    def _to_bbox(points: list) -> BoundingBox:
        xs = [p[0] for p in points]
        ys = [p[1] for p in points]
        return BoundingBox(
            x_min=float(min(xs)),
            y_min=float(min(ys)),
            x_max=float(max(xs)),
            y_max=float(max(ys)),
        )

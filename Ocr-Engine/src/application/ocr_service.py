import asyncio
from typing import List, Optional, Tuple, Union

from domain.entities import OCRResult
from domain.interfaces import OCREngine


class OCRApplicationService:
    def __init__(
        self,
        engine: OCREngine,
        batch_processor: Optional["DynamicBatchProcessor"] = None,  # noqa: F821
    ) -> None:
        self._engine = engine
        self._batch_processor = batch_processor

    async def extract_text(self, image_bytes: bytes, language: str = "en") -> OCRResult:
        if not image_bytes:
            raise ValueError("image_bytes is empty")
        if self._batch_processor is not None:
            return await self._batch_processor.submit(image_bytes, language)
        return await self._engine.extract(image_bytes, language)

    async def extract_text_batch(
        self,
        requests: List[Tuple[bytes, str]],
    ) -> List[Union[OCRResult, Exception]]:
        if self._batch_processor is not None:
            futures = [self._batch_processor.submit(b, l) for b, l in requests]
            return list(await asyncio.gather(*futures, return_exceptions=True))
        return list(
            await asyncio.gather(
                *(self._engine.extract(b, l) for b, l in requests),
                return_exceptions=True,
            )
        )

    def engine_version(self) -> str:
        return self._engine.get_version()

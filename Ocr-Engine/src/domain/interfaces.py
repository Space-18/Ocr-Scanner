import asyncio
from abc import ABC, abstractmethod
from typing import List, Tuple

from domain.entities import OCRResult


class OCREngine(ABC):
    @abstractmethod
    async def extract(self, image_bytes: bytes, language: str = "en") -> OCRResult:
        ...

    async def extract_batch(
        self, requests: List[Tuple[bytes, str]]
    ) -> List[OCRResult]:
        return list(
            await asyncio.gather(*(self.extract(b, l) for b, l in requests))
        )

    @abstractmethod
    def get_version(self) -> str:
        ...

    def warm_up(self) -> None:
        pass

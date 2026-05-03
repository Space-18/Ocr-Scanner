import asyncio
import logging
from dataclasses import dataclass, field
from typing import List, Optional

from domain.entities import OCRResult
from domain.interfaces import OCREngine

logger = logging.getLogger(__name__)


@dataclass
class _PendingItem:
    image_bytes: bytes
    language: str
    future: asyncio.Future = field(default_factory=lambda: asyncio.get_event_loop().create_future())


class DynamicBatchProcessor:
    """
    Accumulates individual requests, flushes when max_batch_size is reached
    OR max_wait_ms elapses — whichever comes first.

    submit() is synchronous and returns an asyncio.Future; the caller awaits it.
    When the queue is at capacity, submit() raises asyncio.QueueFull (backpressure).
    """

    def __init__(
        self,
        engine: OCREngine,
        max_batch_size: int = 8,
        max_wait_ms: int = 20,
        max_queue_size: int = 256,
    ) -> None:
        self._engine = engine
        self._max_batch_size = max_batch_size
        self._max_wait_s = max_wait_ms / 1000.0
        self._queue: asyncio.Queue[_PendingItem] = asyncio.Queue(maxsize=max_queue_size)
        self._worker_task: Optional[asyncio.Task] = None

    def start(self) -> None:
        self._worker_task = asyncio.ensure_future(self._worker_loop())
        logger.info(
            "DynamicBatchProcessor started (max_batch=%d, max_wait_ms=%d, queue=%d)",
            self._max_batch_size,
            int(self._max_wait_s * 1000),
            self._queue.maxsize,
        )

    async def stop(self) -> None:
        if self._worker_task:
            self._worker_task.cancel()
            await asyncio.gather(self._worker_task, return_exceptions=True)
        while not self._queue.empty():
            try:
                item = self._queue.get_nowait()
                if not item.future.done():
                    item.future.cancel()
            except asyncio.QueueEmpty:
                break

    def submit(self, image_bytes: bytes, language: str = "en") -> asyncio.Future:
        """Non-blocking. Raises asyncio.QueueFull under backpressure."""
        loop = asyncio.get_event_loop()
        item = _PendingItem(
            image_bytes=image_bytes,
            language=language,
            future=loop.create_future(),
        )
        self._queue.put_nowait(item)
        return item.future

    async def _worker_loop(self) -> None:
        while True:
            try:
                batch = await self._collect_batch()
            except asyncio.CancelledError:
                return
            if batch:
                asyncio.ensure_future(self._process_batch(batch))

    async def _collect_batch(self) -> List[_PendingItem]:
        first = await self._queue.get()
        batch = [first]
        deadline = asyncio.get_event_loop().time() + self._max_wait_s

        while len(batch) < self._max_batch_size:
            remaining = deadline - asyncio.get_event_loop().time()
            if remaining <= 0:
                break
            try:
                item = await asyncio.wait_for(self._queue.get(), timeout=remaining)
                batch.append(item)
            except asyncio.TimeoutError:
                break

        return batch

    async def _process_batch(self, batch: List[_PendingItem]) -> None:
        requests = [(item.image_bytes, item.language) for item in batch]
        try:
            results = await self._engine.extract_batch(requests)
            for item, result in zip(batch, results):
                if not item.future.done():
                    item.future.set_result(result)
        except Exception as exc:
            logger.exception("Batch processing failed for %d items", len(batch))
            for item in batch:
                if not item.future.done():
                    item.future.set_exception(exc)

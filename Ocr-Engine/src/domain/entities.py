from dataclasses import dataclass, field
from typing import List


@dataclass(frozen=True)
class BoundingBox:
    x_min: float
    y_min: float
    x_max: float
    y_max: float


@dataclass(frozen=True)
class TextRegion:
    text: str
    confidence: float
    bounding_box: BoundingBox


@dataclass(frozen=True)
class OCRResult:
    full_text: str
    confidence: float
    regions: List[TextRegion]
    engine_version: str

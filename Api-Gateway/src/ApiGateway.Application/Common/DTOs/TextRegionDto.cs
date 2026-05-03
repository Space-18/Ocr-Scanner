namespace ApiGateway.Application.Common.DTOs;

public record TextRegionDto(string Text, float Confidence, BoundingBoxDto BoundingBox);

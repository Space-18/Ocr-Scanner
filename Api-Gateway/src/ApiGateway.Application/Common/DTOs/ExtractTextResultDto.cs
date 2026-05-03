namespace ApiGateway.Application.Common.DTOs;

public record ExtractTextResultDto(
    string FullText,
    float Confidence,
    IReadOnlyList<TextRegionDto> Regions,
    string EngineVersion);

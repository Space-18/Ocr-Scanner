using ApiGateway.Application.Common.DTOs;
using ApiGateway.Domain.Enums;

namespace ApiGateway.Application.Common.Interfaces;

public interface IOcrService
{
    Task<ExtractTextResultDto> ExtractTextAsync(byte[] image, string language, ImageFormat format, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ExtractTextResultDto>> ExtractTextBatchAsync(IEnumerable<(byte[] Image, string Language, ImageFormat Format)> requests, CancellationToken cancellationToken = default);
    Task<HealthCheckResultDto> HealthCheckAsync(CancellationToken cancellationToken = default);
}

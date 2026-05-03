using ApiGateway.Application.Common.DTOs;
using ApiGateway.Application.Common.Interfaces;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Queries.HealthCheck;

public class HealthCheckQueryHandler : IRequestHandler<HealthCheckQuery, HealthCheckResultDto>
{
    private readonly IOcrService _ocrService;

    public HealthCheckQueryHandler(IOcrService ocrService)
    {
        _ocrService = ocrService;
    }

    public Task<HealthCheckResultDto> Handle(HealthCheckQuery request, CancellationToken cancellationToken)
        => _ocrService.HealthCheckAsync(cancellationToken);
}

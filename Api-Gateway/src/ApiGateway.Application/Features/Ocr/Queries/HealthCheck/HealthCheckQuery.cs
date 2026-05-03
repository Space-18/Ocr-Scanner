using ApiGateway.Application.Common.DTOs;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Queries.HealthCheck;

public record HealthCheckQuery : IRequest<HealthCheckResultDto>;

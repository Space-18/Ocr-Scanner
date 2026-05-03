namespace ApiGateway.Application.Common.DTOs;

public record HealthCheckResultDto(bool Healthy, string EngineVersion);

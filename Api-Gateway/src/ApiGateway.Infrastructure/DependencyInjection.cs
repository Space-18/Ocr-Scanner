using ApiGateway.Application.Common.Interfaces;
using ApiGateway.Infrastructure.GrpcClients;
using Microsoft.Extensions.DependencyInjection;
using Ocr.V1;

namespace ApiGateway.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string ocrEngineAddress)
    {
        services.AddGrpcClient<OCRService.OCRServiceClient>(o =>
        {
            o.Address = new Uri(ocrEngineAddress);
        });

        services.AddScoped<IOcrService, OcrGrpcClient>();

        return services;
    }
}

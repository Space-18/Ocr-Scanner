using ApiGateway.Application.Common.DTOs;
using ApiGateway.Application.Common.Interfaces;
using ApiGateway.Domain.Enums;
using Google.Protobuf;
using Grpc.Core;
using Ocr.V1;
using ImageFormat = ApiGateway.Domain.Enums.ImageFormat;

namespace ApiGateway.Infrastructure.GrpcClients;

public class OcrGrpcClient : IOcrService
{
    private readonly OCRService.OCRServiceClient _client;

    public OcrGrpcClient(OCRService.OCRServiceClient client)
    {
        _client = client;
    }

    public async Task<ExtractTextResultDto> ExtractTextAsync(byte[] image, string language, ImageFormat format, CancellationToken cancellationToken = default)
    {
        var request = new ExtractTextRequest
        {
            Image = ByteString.CopyFrom(image),
            Language = language,
            Format = MapFormat(format)
        };

        var response = await _client.ExtractTextAsync(request, cancellationToken: cancellationToken);
        return MapResponse(response);
    }

    public async Task<IReadOnlyList<ExtractTextResultDto>> ExtractTextBatchAsync(
        IEnumerable<(byte[] Image, string Language, ImageFormat Format)> requests,
        CancellationToken cancellationToken = default)
    {
        var batchRequest = new ExtractTextBatchRequest();
        foreach (var (image, language, format) in requests)
        {
            batchRequest.Requests.Add(new ExtractTextRequest
            {
                Image = ByteString.CopyFrom(image),
                Language = language,
                Format = MapFormat(format)
            });
        }

        var response = await _client.ExtractTextBatchAsync(batchRequest, cancellationToken: cancellationToken);
        return response.Responses.Select(MapResponse).ToList();
    }

    public async Task<HealthCheckResultDto> HealthCheckAsync(CancellationToken cancellationToken = default)
    {
        var response = await _client.HealthCheckAsync(new HealthCheckRequest(), cancellationToken: cancellationToken);
        return new HealthCheckResultDto(response.Healthy, response.EngineVersion);
    }

    private static Ocr.V1.ImageFormat MapFormat(ImageFormat format) => format switch
    {
        ImageFormat.Jpeg => Ocr.V1.ImageFormat.Jpeg,
        ImageFormat.Png => Ocr.V1.ImageFormat.Png,
        ImageFormat.Tiff => Ocr.V1.ImageFormat.Tiff,
        ImageFormat.Webp => Ocr.V1.ImageFormat.Webp,
        _ => Ocr.V1.ImageFormat.Unspecified
    };

    private static ExtractTextResultDto MapResponse(ExtractTextResponse response) => new(
        response.FullText,
        response.Confidence,
        response.Regions.Select(r => new TextRegionDto(
            r.Text,
            r.Confidence,
            new BoundingBoxDto(r.BoundingBox.XMin, r.BoundingBox.YMin, r.BoundingBox.XMax, r.BoundingBox.YMax)
        )).ToList(),
        response.EngineVersion);
}

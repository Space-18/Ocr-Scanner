using ApiGateway.Application.Common.DTOs;
using ApiGateway.Application.Common.Interfaces;
using ApiGateway.Domain.Enums;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractTextBatch;

public class ExtractTextBatchCommandHandler : IRequestHandler<ExtractTextBatchCommand, IReadOnlyList<ExtractTextResultDto>>
{
    private readonly IOcrService _ocrService;

    public ExtractTextBatchCommandHandler(IOcrService ocrService)
    {
        _ocrService = ocrService;
    }

    public Task<IReadOnlyList<ExtractTextResultDto>> Handle(ExtractTextBatchCommand request, CancellationToken cancellationToken)
    {
        var items = request.Items.Select(i => (i.Image, i.Language, i.Format));
        return _ocrService.ExtractTextBatchAsync(items, cancellationToken);
    }
}

using ApiGateway.Application.Common.DTOs;
using ApiGateway.Application.Common.Interfaces;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractText;

public class ExtractTextCommandHandler : IRequestHandler<ExtractTextCommand, ExtractTextResultDto>
{
    private readonly IOcrService _ocrService;

    public ExtractTextCommandHandler(IOcrService ocrService)
    {
        _ocrService = ocrService;
    }

    public Task<ExtractTextResultDto> Handle(ExtractTextCommand request, CancellationToken cancellationToken)
        => _ocrService.ExtractTextAsync(request.Image, request.Language, request.Format, cancellationToken);
}

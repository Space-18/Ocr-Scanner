using ApiGateway.Application.Common.DTOs;
using ApiGateway.Domain.Enums;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractTextBatch;

public record ExtractTextBatchItem(byte[] Image, string Language, ImageFormat Format);

public record ExtractTextBatchCommand(IReadOnlyList<ExtractTextBatchItem> Items) : IRequest<IReadOnlyList<ExtractTextResultDto>>;

using ApiGateway.Application.Common.DTOs;
using ApiGateway.Domain.Enums;
using MediatR;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractText;

public record ExtractTextCommand(byte[] Image, string Language, ImageFormat Format) : IRequest<ExtractTextResultDto>;

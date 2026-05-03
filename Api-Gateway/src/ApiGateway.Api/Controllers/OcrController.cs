using ApiGateway.Application.Common.DTOs;
using ApiGateway.Application.Features.Ocr.Commands.ExtractText;
using ApiGateway.Application.Features.Ocr.Commands.ExtractTextBatch;
using ApiGateway.Application.Features.Ocr.Queries.HealthCheck;
using ApiGateway.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ApiGateway.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OcrController : ControllerBase
{
    private readonly IMediator _mediator;

    public OcrController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("extract-text")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ExtractTextResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ExtractText(
        IFormFile image,
        [FromForm] string language = "eng",
        [FromForm] ImageFormat format = ImageFormat.Unspecified,
        CancellationToken cancellationToken = default)
    {
        using var ms = new MemoryStream();
        await image.CopyToAsync(ms, cancellationToken);

        var result = await _mediator.Send(new ExtractTextCommand(ms.ToArray(), language, format), cancellationToken);
        return Ok(result);
    }

    [HttpPost("extract-text-batch")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(IReadOnlyList<ExtractTextResultDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ExtractTextBatch(
        [FromForm] IFormFileCollection images,
        [FromForm] string language = "eng",
        [FromForm] ImageFormat format = ImageFormat.Unspecified,
        CancellationToken cancellationToken = default)
    {
        var items = new List<ExtractTextBatchItem>();
        foreach (var image in images)
        {
            using var ms = new MemoryStream();
            await image.CopyToAsync(ms, cancellationToken);
            items.Add(new ExtractTextBatchItem(ms.ToArray(), language, format));
        }

        var result = await _mediator.Send(new ExtractTextBatchCommand(items), cancellationToken);
        return Ok(result);
    }

    [HttpGet("health")]
    [ProducesResponseType(typeof(HealthCheckResultDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> HealthCheck(CancellationToken cancellationToken = default)
    {
        var result = await _mediator.Send(new HealthCheckQuery(), cancellationToken);
        return Ok(result);
    }
}

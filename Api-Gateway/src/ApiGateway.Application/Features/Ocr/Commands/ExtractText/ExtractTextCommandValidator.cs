using FluentValidation;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractText;

public class ExtractTextCommandValidator : AbstractValidator<ExtractTextCommand>
{
    public ExtractTextCommandValidator()
    {
        RuleFor(x => x.Image)
            .NotNull().WithMessage("Image is required.")
            .Must(img => img.Length > 0).WithMessage("Image cannot be empty.")
            .Must(img => img.Length <= 10 * 1024 * 1024).WithMessage("Image must not exceed 10 MB.");

        RuleFor(x => x.Language)
            .NotEmpty().WithMessage("Language is required.")
            .MaximumLength(10).WithMessage("Language code must not exceed 10 characters.");

        RuleFor(x => x.Format)
            .IsInEnum().WithMessage("Invalid image format.");
    }
}

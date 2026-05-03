using FluentValidation;

namespace ApiGateway.Application.Features.Ocr.Commands.ExtractTextBatch;

public class ExtractTextBatchCommandValidator : AbstractValidator<ExtractTextBatchCommand>
{
    public ExtractTextBatchCommandValidator()
    {
        RuleFor(x => x.Items)
            .NotNull().NotEmpty().WithMessage("At least one item is required.")
            .Must(items => items.Count <= 10).WithMessage("Batch cannot exceed 10 items.");

        RuleForEach(x => x.Items).ChildRules(item =>
        {
            item.RuleFor(i => i.Image)
                .NotNull()
                .Must(img => img.Length > 0).WithMessage("Image cannot be empty.")
                .Must(img => img.Length <= 10 * 1024 * 1024).WithMessage("Image must not exceed 10 MB.");

            item.RuleFor(i => i.Language)
                .NotEmpty().MaximumLength(10);

            item.RuleFor(i => i.Format)
                .IsInEnum().WithMessage("Invalid image format.");
        });
    }
}
